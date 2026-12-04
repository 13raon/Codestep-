import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;
import javax.tools.ToolProvider;
import java.util.*;
import java.io.*;
import java.nio.file.*;
import static java.nio.charset.StandardCharsets.UTF_8;

/** Interactive debugger for one CodeStep Java project. The learner VM is a separate process. */
public final class Debug41 {
    private final BufferedReader control = new BufferedReader(new InputStreamReader(System.in, UTF_8));
    private final Set<String> files = new HashSet<>();
    private final Set<String> points = new HashSet<>();
    private final Map<Location, String> locations = new LinkedHashMap<>();
    private final Map<Location,BreakpointRequest> active = new HashMap<>();
    private boolean stepping;
    private EventRequestManager requests;
    private static synchronized void emit(String s) {
        System.out.println("@cs41 " + s);
        System.out.flush();
    }
    private static String quote(String s) {
        StringBuilder b = new StringBuilder("\"");
        s.codePoints().limit(240).forEach(c -> {
            if (c == '"' || c == '\\') b.append('\\');
            if (c < 32 || (c >= 0xd800 && c <= 0xdfff)) b.append(String.format("\\u%04x",c));
            else b.appendCodePoint(c);
        });
        return b.append('"').toString();
    }
    private static String show(Value v, int depth) {
        if (v == null) return "null";
        if (v instanceof StringReference s) return quote(s.value());
        if (v instanceof ArrayReference a && depth == 0) {
            StringJoiner text = new StringJoiner(", ","[","]");
            for (Value item : a.getValues(0, Math.min(8,a.length()))) text.add(show(item, 1));
            if (a.length() > 8) text.add("…");
            return text.toString();
        }
        if (v instanceof ObjectReference o) return o.referenceType().name() + " #" + o.uniqueID();
        return v.toString();
    }
    private boolean command() throws IOException {
        String s = control.readLine();
        if (s == null || s.equals("stop")) return false;
        String[] fields = s.split("\t");
        points.clear();
        for (int i=1; i < fields.length; i++) points.add(fields[i]);
        stepping = fields[0].equals("step") || (fields[0].equals("start") && points.isEmpty());
        return true;
    }
    private void reconcile() {
        for (var entry : locations.entrySet()) {
            Location l = entry.getKey();
            if (stepping || points.contains(entry.getValue())) {
                if (!active.containsKey(l)) {
                    BreakpointRequest bp = requests.createBreakpointRequest(l);
                    bp.enable();
                    active.put(l,bp);
                }
            } else if (active.containsKey(l)) {
                requests.deleteEventRequest(active.remove(l));
            }
        }
    }
    private void prepare(ReferenceType type) {
        try {
            for (Location l : type.allLineLocations()) {
                if (l.lineNumber() > 0 && files.contains(l.sourceName()))
                    locations.put(l,l.sourceName()+":"+l.lineNumber());
            }
            reconcile();
        } catch (AbsentInformationException ignored) {}
    }
    private void snapshot(BreakpointEvent bp) throws Exception {
        ThreadReference t = bp.thread();
        StackFrame frame = t.frame(0);
        StringJoiner vars = new StringJoiner(",","{","}");
        try {
            List<LocalVariable> names = frame.visibleVariables();
            names = names.subList(0,Math.min(32,names.size()));
            var values = frame.getValues(names);
            for (var name : names)
                vars.add(quote(name.name())+":"+quote(show(values.get(name),0)));
        } catch (AbsentInformationException ignored) {}
        StringJoiner stack = new StringJoiner(",","[","]");
        for (StackFrame f : t.frames(0,Math.min(20,t.frameCount()))) {
            Location l = f.location();
            try {
                if (files.contains(l.sourceName())) stack.add(quote(l.declaringType().name()+"."+l.method().name()+" · "+l.sourceName()+":"+l.lineNumber()));
            } catch (AbsentInformationException ignored) {}
        }
        emit("{\"status\":\"paused\",\"file\":"+quote(bp.location().sourceName())+
            ",\"line\":"+bp.location().lineNumber()+",\"locals\":"+vars+",\"stack\":"+stack+"}");
    }
    private static Thread pump(InputStream in) {
        Thread t = new Thread(() -> {
            try {
                byte[] chunk = new byte[4096];
                for (int n; (n=in.read(chunk))!=-1;) {
                    emit("{\"bytes\":\""+Base64.getEncoder().encodeToString(Arrays.copyOf(chunk,n))+"\"}");
                }
            } catch (IOException ignored) {}
        });
        t.setDaemon(true);
        t.start();
        return t;
    }
    private int execute(String[] args) throws Exception {
        if (!command()) return 0;
        Collections.addAll(files,Arrays.copyOfRange(args,1,args.length));
        List<String> options = new ArrayList<>(List.of("-proc:none","-g","-encoding","UTF-8","-d",".","-classpath",".","-Xmaxerrs","8"));
        options.addAll(files);
        int rc = ToolProvider.getSystemJavaCompiler().run(null,System.err,System.err,options.toArray(String[]::new));
        if (rc != 0) return rc;
        if (!Files.isRegularFile(Path.of(args[0]+".class"))) {
            System.err.println("시작 파일 이름과 같은 클래스가 필요합니다. 패키지 선언을 제거하세요.");
            return 1;
        }
        LaunchingConnector connector = Bootstrap.virtualMachineManager().defaultConnector();
        var config = connector.defaultArguments();
        config.get("main").setValue(args[0]);
        config.get("options").setValue("-Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8 -Xint -Xmx160m -cp .");
        VirtualMachine vm = connector.launch(config);
        Process p = vm.process();
        try {
            Thread out=pump(p.getInputStream()), err=pump(p.getErrorStream());
            Thread input = new Thread(() -> {
                try (OutputStream w=p.getOutputStream()) { Files.copy(Path.of(".stdin41"),w); }
                catch (IOException ignored) {}
            });
            input.setDaemon(true);
            input.start();
            requests=vm.eventRequestManager();
            for (String n : files) {
                var r = requests.createClassPrepareRequest();
                r.addSourceNameFilter(n);
                r.enable();
            }
            emit("{\"status\":\"ready\"}");
            loop: while (true) {
                EventSet events=vm.eventQueue().remove();
                boolean paused = false;
                for (Event e:events) {
                    // A VMDeathEvent can precede the last JDI resume and process shutdown.
                    // Keep draining events until disconnect. The controller enforces the deadline.
                    if (e instanceof VMDisconnectEvent) break loop;
                    if (e instanceof ClassPrepareEvent cl) prepare(cl.referenceType());
                    if (e instanceof BreakpointEvent bp && !paused) {
                        paused=true;
                        snapshot(bp);
                        if (!command()) return 0;
                        reconcile();
                    }
                }
                try { events.resume(); } catch (VMDisconnectedException finished) { break loop; }
            }
            p.waitFor();
            out.join(500);
            err.join(500);
            return p.exitValue();
        } finally {
            if (p.isAlive()) p.destroyForcibly();
        }
    }
    public static void main(String[] args) throws Exception {
        System.exit(new Debug41().execute(args));
    }
}
