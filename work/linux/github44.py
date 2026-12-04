"""The separately installed GitHub CLI owns account access. CodeStep sends only
selected portfolio text and never updates a pre-existing Git reference."""
import json
import os
import re
import secrets
import shutil
import subprocess
import time
from portfolio42 import entries

REPO = re.compile(r'[A-Za-z0-9-]{1,39}/[A-Za-z0-9_.-]{1,100}')
INSTALL = 'https://cli.github.com/'
FAIL = 'GitHub 요청을 완료하지 못했어요. 네트워크와 저장소 권한을 확인한 후 다시 시도하세요.'
FIELDS = '''nameWithOwner isPrivate isArchived isDisabled viewerPermission
  defaultBranchRef { name target { ... on Commit { oid tree { oid } } } }'''
LIST = '''query($cursor:String){viewer{login repositories(first:100,after:$cursor,
  ownerAffiliations:[OWNER],orderBy:{field:UPDATED_AT,direction:DESC}){
  nodes{''' + FIELDS + '''} pageInfo{hasNextPage endCursor}}}}'''
ONE = '''query($repo:String!){viewer{login repository(name:$repo){''' + FIELDS + '''}}}'''


def valid_link(url):
    if isinstance(url, str) and url.startswith('https://github.com/'):
        name = url[len('https://github.com/'):]
        if REPO.fullmatch(name) and name.split('/')[1] not in ('.', '..'):
            return True
    return url == INSTALL or (isinstance(url, str) and re.fullmatch(
        r'https://github\.com/[A-Za-z0-9-]{1,39}/[A-Za-z0-9_.-]{1,100}/'
        r'(?:tree/(codestep-[0-9a-f]{12})/\1|compare(?:/'
        r'[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*(?:/[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*)*\.\.\.codestep-[0-9a-f]{12})?)', url)
        and url.split('/')[4] not in ('.','..'))


def valid_repo(name, login):
    return (isinstance(name, str) and REPO.fullmatch(name)
            and name.split('/')[0] == login and name.split('/')[1] not in ('.', '..'))


def eligible(repo, login):
    return (repo and valid_repo(repo['nameWithOwner'], login) and repo['defaultBranchRef']
            and not repo['isArchived'] and not repo['isDisabled']
            and repo['viewerPermission'] in ('ADMIN','MAINTAIN','WRITE'))


def sha(value):
    if not isinstance(value,str) or not re.fullmatch('[0-9a-f]{40}',value):
        raise ValueError(FAIL)
    return value


def request(req):
    try:
        return execute(req)
    except ValueError as exc:
        return dict(status='error',message=str(exc))
    except Exception:
        return dict(status='error',message=FAIL)


SEARCH_LIMIT = 30
SEARCH_PAGES = 10
SEARCH_ERROR = 'GitHub 검색에 연결하지 못했어요. 인터넷 연결을 확인한 뒤 다시 시도하세요.'
SEARCH_RATE = 'GitHub 검색 요청이 일시적으로 제한됐어요. 잠시 후 다시 시도하세요.'
SEARCH_INPUT = '검색어와 검색 조건을 다시 확인하세요.'


def search_page(term, language, sort, page, readme=False):
    from urllib.error import HTTPError
    from urllib.parse import urlencode
    from urllib.request import Request, urlopen

    query = term + (' in:name,description,topics,readme' if readme else '') + ' archived:false'
    if language:
        query += ' language:"' + language + '"'
    params = dict(q=query, per_page=SEARCH_LIMIT, page=page)
    if sort != 'best':
        params.update(sort=sort, order='desc')
    req = Request('https://api.github.com/search/repositories?' + urlencode(params),
                  headers={'Accept': 'application/vnd.github+json', 'User-Agent': 'CodeStep-Search'})
    try:
        with urlopen(req, timeout=10) as response:
            data = json.load(response)
        if not isinstance(data.get('items'), list):
            raise ValueError()
        items = []
        for repo in data['items']:
            name = repo.get('full_name')
            if (not isinstance(name, str) or not REPO.fullmatch(name)
                    or name.split('/')[1] in ('.', '..') or repo.get('private')
                    or repo.get('archived') or repo.get('disabled')):
                continue
            license_id = (repo.get('license') or {}).get('spdx_id')
            items.append(dict(name=name, description=(repo.get('description') or '')[:500],
                              language=repo.get('language') or '', stars=repo.get('stargazers_count', 0),
                              license=license_id if license_id and license_id != 'NOASSERTION' else '',
                              updated=(repo.get('updated_at') or '')[:10], topics=(repo.get('topics') or [])[:8]))
        return items, data['total_count'] > page * SEARCH_LIMIT, bool(data.get('incomplete_results'))
    except HTTPError as exc:
        exc.close()
        if exc.code in (403, 429):
            raise ValueError(SEARCH_RATE) from exc
        if exc.code == 422:
            raise ValueError(SEARCH_INPUT) from exc
        raise ValueError(SEARCH_ERROR) from exc
    except Exception as exc:
        raise ValueError(SEARCH_ERROR) from exc


def search(req):
    from concurrent.futures import ThreadPoolExecutor
    from itertools import zip_longest

    terms = req.get('terms')
    readme = req.get('readme', False)
    lang, sort, page = req.get('language', ''), req.get('sort', 'best'), req.get('page', 1)
    if (not isinstance(terms, list) or not 1 <= len(terms) <= 2
            or not isinstance(lang, str) or not re.fullmatch(r'[A-Za-z0-9+#. -]{0,35}', lang)
            or sort not in ('best', 'stars', 'updated') or type(readme) is not bool
            or type(page) is not int or not 1 <= page <= SEARCH_PAGES):
        raise ValueError(SEARCH_INPUT)
    queries = {}
    for original in terms:
        term = original
        if not isinstance(term, str) or len(term) > 180:
            raise ValueError(SEARCH_INPUT)
        term = ' '.join(re.sub(r'[:"]', ' ', term).split())
        if not term:
            raise ValueError(SEARCH_INPUT)
        queries.setdefault(term.casefold(), (term, original))

    results, errors, next_terms = [], [], []
    with ThreadPoolExecutor(max_workers=2) as pool:
        jobs = [(original, pool.submit(search_page, term, lang, sort, page, readme))
                for term, original in queries.values()]
        for original, job in jobs:
            try:
                result = job.result()
                results.append(result)
                if result[1] and page < SEARCH_PAGES:
                    next_terms.append(original)
            except ValueError as exc:
                errors.append(exc)
    # Alternate the expanded and original queries so both have prominent results.
    seen = {}
    for row in zip_longest(*(result[0] for result in results)):
        for item in row:
            if item:
                seen.setdefault(item['name'].lower(), item)
    if errors and not seen:
        raise errors[0]
    items = list(seen.values())
    if sort != 'best':
        items.sort(key=lambda item: item[sort], reverse=True)
    return dict(status='ok', items=items, more=bool(next_terms), nextTerms=next_terms,
                partial=bool(errors) or any(r[2] for r in results))


def execute(req):
    op = req.get('op')
    if op == 'search':
        return search(req)
    if op not in ('status','repos','publish'):
        raise ValueError('지원하지 않는 GitHub 요청이에요.')
    if op == 'publish':
        name = req.get('repo')
        if not valid_repo(name, req.get('login')) or type(req.get('private')) is not bool:
            raise ValueError('게시할 저장소를 다시 선택하세요.')
        entries('codestep',req.get('files'))
    cli = shutil.which('gh.exe' if os.name == 'nt' else 'gh')
    if not cli:
        raise ValueError('GitHub CLI(gh)를 설치한 뒤 CodeStep을 다시 실행하세요.')
    deadline = time.monotonic()+85
    env = dict(os.environ, GH_PROMPT_DISABLED='1', GH_NO_UPDATE_NOTIFIER='1',
               GH_NO_EXTENSION_UPDATE_NOTIFIER='1', NO_COLOR='1')
    def api(path, body):
        remaining = deadline-time.monotonic()
        if remaining <= 0:
            raise ValueError(FAIL)
        proc = subprocess.run([cli,'api','--hostname','github.com','--method','POST',
                               path,'--input','-'],input=json.dumps(body,ensure_ascii=False).encode(),
                              stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,env=env,
                              timeout=min(35,remaining),creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
        if proc.returncode:
            if path == 'graphql':
                raise ValueError('GitHub 연결을 확인할 수 없어요. 인터넷 연결과 gh auth login --web --hostname github.com 로그인 상태를 확인하세요.')
            raise ValueError(FAIL)
        result = json.loads(proc.stdout)
        if not isinstance(result,dict) or result.get('errors'):
            raise ValueError(FAIL)
        return result
    def viewer(query,**variables):
        return api('graphql',dict(query=query,variables=variables))['data']['viewer']
    if op == 'status':
        return dict(status='ok',login=viewer('{viewer{login}}')['login'])
    if op == 'repos':
        items, cursor, login = [], None, None
        while True:
            data = viewer(LIST,cursor=cursor)
            if login and login != data['login']:
                raise ValueError('계정이 바뀌었어요. 다시 연결해 주세요.')
            login = data['login']
            page = data['repositories']
            for repo in page['nodes']:
                if eligible(repo,login):
                    items.append(dict(name=repo['nameWithOwner'],private=repo['isPrivate'],
                                      branch=repo['defaultBranchRef']['name']))
            if not page['pageInfo']['hasNextPage']:
                return dict(status='ok',login=login,repos=items)
            cursor = page['pageInfo']['endCursor']

    # Recheck account, ownership, visibility and branch at the time of consent.
    data = viewer(ONE,repo=name.split('/')[1])
    repo = data.get('repository')
    if (req['login'] != data['login'] or not eligible(repo,data['login'])
            or name != repo['nameWithOwner'] or req['private'] is not repo['isPrivate']):
        raise ValueError('계정, 권한 또는 공개 범위가 변경됐어요. 저장소 목록을 새로 불러오세요.')
    parent = repo['defaultBranchRef']['target']
    base = sha(parent['tree']['oid'])
    commit = sha(parent['oid'])
    label = 'codestep-'+secrets.token_hex(6)
    path = 'repos/'+name+'/git/'
    changes = [dict(path=label+'/'+key,mode='100644',type='blob',content=value)
               for key,value in req['files'].items()]
    tree = sha(api(path+'trees',dict(base_tree=base,tree=changes))['sha'])
    new = sha(api(path+'commits',dict(message='Add CodeStep portfolio '+label,
                                      tree=tree,parents=[commit]))['sha'])
    ref = 'refs/heads/'+label
    try:
        created = api(path+'refs',dict(ref=ref,sha=new))
        if created['ref'] != ref or created['object']['sha'] != new:
            raise ValueError(FAIL)
    except Exception:
        raise ValueError('게시 결과를 확인하지 못했어요. 다시 시도하기 전에 GitHub에서 '+label+' 브랜치를 확인하세요.') from None
    return dict(status='ok',url='https://github.com/'+name+'/tree/'+label+'/'+label,
                branch=label,folder=label,base=repo['defaultBranchRef']['name'],login=data['login'])
