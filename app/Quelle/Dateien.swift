import UniformTypeIdentifiers
import WebKit

/// Liefert die mitgelieferten Spieldateien unter boot://spiel/ aus. Nichts davon kommt aus dem Netz.
final class Dateien: NSObject, WKURLSchemeHandler {
    static let schema = "boot"
    static let start = URL(string: "boot://spiel/index.html")!
    static let wurzel = Bundle.main.resourceURL!.appendingPathComponent("web").standardizedFileURL

    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        let url = t.request.url ?? Self.start
        let datei = Self.wurzel.appendingPathComponent(url.path).standardizedFileURL
        let d = datei.path.hasPrefix(Self.wurzel.path + "/") ? try? Data(contentsOf: datei) : nil
        var art = UTType(filenameExtension: datei.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        if art.hasPrefix("text/") || art == "application/json" { art += ";charset=utf-8" }
        t.didReceive(HTTPURLResponse(url: url, statusCode: d == nil ? 404 : 200, httpVersion: "HTTP/1.1",
                                     headerFields: ["Content-Type": art, "Cache-Control": "no-store"])!)
        t.didReceive(d ?? Data())
        t.didFinish()
    }

    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) {}
}
