import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
public class JavaSteps {
 static String q(String s){
  StringBuilder b=new StringBuilder("\"");
  s.codePoints().limit(180).forEach(c->{if(c==34||c==92)b.append((char)92);if(c<32)b.append(String.format("\\u%04x",c));else b.appendCodePoint(c);});
  return b.append('"').toString();
 }
 static String show(Value v){
  if(v==null)return "null";
  if(v instanceof StringReference s)return "\""+s.value()+"\"";
  if(v instanceof ArrayReference a)return a.getValues(0,Math.min(10,a.length())).toString()+(a.length()>10?" …":"");
  if(v instanceof ObjectReference o)return o.referenceType().name()+" #"+o.uniqueID();
  return v.toString();
 }
 static Thread pump(InputStream in,OutputStream out){
  Thread t=new Thread(()->{try{in.transferTo(out);out.flush();}catch(IOException ignore){}});
  t.setDaemon(true);t.start();return t;
 }
 public static void main(String[] args)throws Exception{
  LaunchingConnector c=Bootstrap.virtualMachineManager().defaultConnector();
  var config=c.defaultArguments();
  config.get("main").setValue("Main");
  config.get("options").setValue("-Dfile.encoding=UTF-8 -Xmx128m -cp .");
  VirtualMachine vm=c.launch(config);
  Process p=vm.process();
  Thread out=pump(p.getInputStream(),System.out),err=pump(p.getErrorStream(),System.err);
  new Thread(()->{try(var w=p.getOutputStream()){System.in.transferTo(w);}catch(IOException ignore){}}).start();
  EventRequestManager manager=vm.eventRequestManager();
  var prepare=manager.createClassPrepareRequest();prepare.addSourceNameFilter("Main.java");prepare.enable();
  int count=0;
  try(PrintWriter log=new PrintWriter("steps",StandardCharsets.UTF_8)){
   vm.resume();
   loop:while(true){
    EventSet events=vm.eventQueue().remove();
    for(Event e:events){
     if(e instanceof VMDisconnectEvent||e instanceof VMDeathEvent)break loop;
     if(e instanceof ClassPrepareEvent cl){
      try{for(Location l:cl.referenceType().allLineLocations()){
       if(l.lineNumber()>0){var bp=manager.createBreakpointRequest(l);bp.enable();}
      }}catch(AbsentInformationException ignored){}
     }
     if(e instanceof BreakpointEvent bp){
      if(++count>140){log.println("!");log.flush();prepare.disable();manager.deleteAllBreakpoints();continue;}
      var frame=bp.thread().frame(0);
      var vars=new StringJoiner(",","{","}");
      try{var locals=frame.visibleVariables();int n=0;
       for(var v:locals){if(++n>14)break;vars.add(q(v.name())+":"+q(show(frame.getValue(v))));}
      }catch(AbsentInformationException ignored){}
      var l=bp.location();
      log.println("{\"line\":"+l.lineNumber()+",\"func\":"+q(l.declaringType().name()+"."+l.method().name())+",\"vars\":"+vars+"}");log.flush();
     }
    }
    events.resume();
   }
  }catch(VMDisconnectedException ignored){}finally{if(p.isAlive()&&!p.waitFor(2400,java.util.concurrent.TimeUnit.MILLISECONDS))p.destroyForcibly();}
  int rc=p.waitFor();out.join(500);err.join(500);System.exit(rc);
 }
}
