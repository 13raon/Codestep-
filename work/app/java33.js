names.java='Java';
art.java='<rect x="2" y="2" width="36" height="36" rx="10" fill="#e7f2fb"/><path d="M9 18h18v6q0 7-9 7t-9-7zm18 2h2a4 4 0 1 1 0 8h-3M7 33h23" fill="none" stroke="#226795" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 15c-6-6 7-5 4-11m1 11c-3-3 5-4 4-7" stroke="#e45b2e" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
units.java='';COURSES.java=[];LABS.java=[];ADVANCED.java={units:[],lessons:[],labs:[]};
BASIC_BRIEFS.java=[];ADV_BRIEFS.java=[];
PROJECTS.java=JAVA_TASKS33.projects;BRIEFS.java=JAVA_TASKS33.brief;
CORE3.java=[...JAVA_BASIC33,...JAVA_ADV33];
const javaExample33='public class Main {\n    public static void main(String[] args) {\n        int total = 0;\n        for (int i = 1; i <= 4; i++) {\n            total += i;\n        }\n        System.out.println(total);\n    }\n}';
function javaProgram33(i){
 const source=JAVA_BASIC33[i][2];
 if(source.includes('public class Main'))return [source,''];
 const parts=source.split('// main 안의 호출'),body=parts.pop().trim();
 const indent=(code,n)=>code.split('\n').map(x=>' '.repeat(n)+x).join('\n');
 return ['public class Main {\n'+(parts.length?indent(parts[0].trim(),4)+'\n\n':'')+'    public static void main(String[] args) {\n'+indent(body,8)+'\n    }\n}',i===5?'blue sky':'']
}
