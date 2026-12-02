package org.example;

import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;

/** Local study server. Keys and source documents are never persisted here. */
public class Main {
    private static final Semaphore SLOTS = new Semaphore(2);
    private static final HttpClient CLIENT = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(15)).build();
    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getenv().getOrDefault("PORT", "8080"));
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/", Main::handle);
        server.start();
        System.out.println("Stuvety: http://127.0.0.1:" + port);
    }
    private static void handle(HttpExchange x) throws IOException {
        try {
            var h = x.getResponseHeaders();
            h.set("X-Content-Type-Options", "nosniff"); h.set("Referrer-Policy", "no-referrer"); h.set("Cache-Control", "no-store");
            h.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'");
            String host = x.getRequestHeaders().getFirst("Host");
            if (!(Objects.equals(host,"127.0.0.1:"+x.getLocalAddress().getPort()) || Objects.equals(host,"localhost:"+x.getLocalAddress().getPort()))) { reply(x,403,"text/plain","Invalid host"); return; }
            String path = x.getRequestURI().getPath();
            if (path.equals("/api/status") && x.getRequestMethod().equals("GET")) { reply(x,200,"application/json","{\"ai\":"+ !System.getenv().getOrDefault("OPENAI_API_KEY", "").isBlank()+"}"); return; }
            if (path.equals("/api/generate")) { generate(x); return; }
            if (!x.getRequestMethod().equals("GET")) { reply(x,405,"text/plain","Method not allowed"); return; }
            String resource = switch(path) { case "/", "/index.html" -> "index.html"; case "/app.js" -> "app.js"; case "/i18n.js" -> "i18n.js"; case "/hu.js" -> "hu.js"; case "/school-catalog.js" -> "school-catalog.js"; case "/learning-sources.js" -> "learning-sources.js"; case "/motion.js" -> "motion.js"; case "/motion.css" -> "motion.css"; case "/hosting.js" -> "hosting.js"; case "/core.js" -> "core.js"; case "/program.js" -> "program.js"; case "/learning-ui.js" -> "learning-ui.js"; case "/interactions.js" -> "interactions.js"; case "/preferences.js" -> "preferences.js"; case "/customize-ui.js" -> "customize-ui.js"; case "/tutor.js" -> "tutor.js"; case "/tutor-ui.js" -> "tutor-ui.js"; case "/style.css" -> "style.css"; case "/learning.css" -> "learning.css"; case "/customize.css" -> "customize.css"; case "/favicon.svg", "/brand.svg" -> "favicon.svg"; default -> null; };
            if (resource == null) { reply(x,404,"text/plain","Not found"); return; }
            try (InputStream in = Main.class.getResourceAsStream("/web/"+resource)) {
                byte[] b = in == null ? Files.readAllBytes(Path.of("src/main/resources/web",resource)) : in.readAllBytes();
                String type = resource.endsWith(".js") ? "text/javascript" : resource.endsWith(".css") ? "text/css" : resource.endsWith(".svg") ? "image/svg+xml" : "text/html";
                reply(x,200,type,new String(b,StandardCharsets.UTF_8));
            }
        } catch (IllegalArgumentException ex) { reply(x,400,"application/json","{\"error\":\"Ongeldige invoer / Invalid input\"}");
        } catch (Exception ex) { reply(x,500,"application/json","{\"error\":\"Verzoek mislukt. Probeer opnieuw. / Request failed. Try again.\"}");
        } finally { x.close(); }
    }
    private static void generate(HttpExchange x) throws Exception {
        if (!x.getRequestMethod().equals("POST")) { reply(x,405,"text/plain","Method not allowed"); return; }
        if (!Objects.equals("http://"+x.getRequestHeaders().getFirst("Host"),x.getRequestHeaders().getFirst("Origin"))) { reply(x,403,"text/plain","Invalid origin"); return; }
        if (!Objects.toString(x.getRequestHeaders().getFirst("Content-Type"),"").startsWith("application/x-www-form-urlencoded")) { reply(x,415,"text/plain","Unsupported content type"); return; }
        String key = System.getenv().getOrDefault("OPENAI_API_KEY", "");
        if (key.isBlank()) { reply(x,503,"application/json","{\"error\":\"Stel OPENAI_API_KEY in en herstart. / Set OPENAI_API_KEY and restart.\"}"); return; }
        byte[] bytes = x.getRequestBody().readNBytes(18_000_001);
        if (bytes.length > 18_000_000) { reply(x,413,"text/plain","Max 18 MB"); return; }
        Map<String,String> form = new HashMap<>();
        for (String pair : new String(bytes,StandardCharsets.UTF_8).split("&")) { String[] p = pair.split("=",2); if(p.length==2) form.put(URLDecoder.decode(p[0],StandardCharsets.UTF_8),URLDecoder.decode(p[1],StandardCharsets.UTF_8)); }
        String source=form.getOrDefault("source",""), request=form.getOrDefault("request",""), attachment=form.getOrDefault("attachment","");
        String mode=form.getOrDefault("mode","program");
        if (!Set.of("program","tutor","grade").contains(mode)) throw new IllegalArgumentException();
        if (source.length()>100_000 || request.length()>16_000 || (source.isBlank() && attachment.isBlank())) throw new IllegalArgumentException();
        if (!attachment.isEmpty() && !attachment.matches("data:(image/(png|jpeg|webp)|application/pdf);base64,[A-Za-z0-9+/=]+")) throw new IllegalArgumentException();
        String instructions=AiContract.instructions(mode,AiContract.language(form.getOrDefault("lang","nl")));
        String content="{\"type\":\"input_text\",\"text\":"+json("STUDY SOURCE:\n"+source+"\nSTUDENT REQUEST:\n"+request)+"}";
        if(!attachment.isEmpty()) content+=attachment.startsWith("data:application/pdf")?",{\"type\":\"input_file\",\"filename\":\"study.pdf\",\"file_data\":"+json(attachment)+"}":",{\"type\":\"input_image\",\"image_url\":"+json(attachment)+"}";
        String payload="{\"model\":"+json(System.getenv().getOrDefault("OPENAI_MODEL","gpt-4.1-mini"))+",\"store\":false,\"max_output_tokens\":"+(mode.equals("program")?14000:2200)+",\"instructions\":"+json(instructions)+",\"input\":[{\"role\":\"user\",\"content\":["+content+"]}],\"text\":{\"format\":"+AiContract.format(mode)+"}}";
        if(!SLOTS.tryAcquire()) { reply(x,429,"application/json","{\"error\":\"Even wachten: er lopen al twee AI-verzoeken. / Two requests already running.\"}"); return; }
        try {
            var response=CLIENT.send(HttpRequest.newBuilder(URI.create("https://api.openai.com/v1/responses")).header("Authorization","Bearer "+key).header("Content-Type","application/json").timeout(Duration.ofSeconds(120)).POST(HttpRequest.BodyPublishers.ofString(payload)).build(),HttpResponse.BodyHandlers.ofString());
            if(response.statusCode()!=200) { reply(x,response.statusCode()==429?429:502,"application/json","{\"error\":\"AI-verzoek mislukt ("+response.statusCode()+"). Controleer sleutel, model en API-tegoed. / Check key, model and API credits.\"}"); return; }
            reply(x,200,"application/json",response.body());
        } catch (HttpTimeoutException ex) {
            reply(x,504,"application/json","{\"error\":\"AI reageerde niet op tijd. Probeer minder lesstof. / AI timed out. Try a smaller source.\"}");
        } finally { SLOTS.release(); }
    }
    static String json(String value) {
        StringBuilder out=new StringBuilder("\"");
        for(char c:value.toCharArray()) switch(c) { case '"' -> out.append("\\\""); case '\\' -> out.append("\\\\"); case '\n' -> out.append("\\n"); case '\r' -> out.append("\\r"); case '\t' -> out.append("\\t"); default -> { if(c<32) out.append(String.format("\\u%04x",(int)c)); else out.append(c); } }
        return out.append('"').toString();
    }
    private static void reply(HttpExchange x,int status,String type,String body) throws IOException {
        byte[] bytes=body.getBytes(StandardCharsets.UTF_8); x.getResponseHeaders().set("Content-Type",type+"; charset=utf-8"); x.sendResponseHeaders(status,bytes.length); x.getResponseBody().write(bytes);
    }
}
