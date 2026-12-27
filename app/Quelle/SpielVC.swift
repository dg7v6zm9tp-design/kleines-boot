import UIKit
import WebKit

/// Zeigt das Spiel und beantwortet, was bruecke.js fragt.
final class SpielVC: UIViewController {
    private(set) var web: WKWebView!

    override func loadView() {
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Dateien(), forURLScheme: Dateien.schema)
        c.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "boot")
        c.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: c)
        web.navigationDelegate = self
        web.allowsLinkPreview = false
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Meer")
        web.scrollView.backgroundColor = web.backgroundColor
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.isScrollEnabled = false
        #if DEBUG
        if #available(iOS 16.4, *) { web.isInspectable = true }
        #endif
        view = web
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        Laden.shared.beiAenderung = { [weak self] in
            self?.web.evaluateJavaScript("dispatchEvent(new Event('kleinesboot-kauf'))")
        }
        Laden.shared.start()
        starte()
    }

    func starte() {
        let u = web.configuration.userContentController
        u.removeAllUserScripts()
        u.addUserScript(WKUserScript(source: Self.bruecke(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web.load(URLRequest(url: Dateien.start))
    }

    private static func bruecke() -> String {
        guard let u = Bundle.main.url(forResource: "bruecke", withExtension: "js"),
              let text = try? String(contentsOf: u, encoding: .utf8),
              let d = try? JSONEncoder().encode(Speicher.shared.werte),
              let stand = String(data: d, encoding: .utf8) else { return "" }
        return text.replacingOccurrences(of: "/*STAND*/{}", with: stand)
    }

    private func antwort(auf m: [String: Any]) async throws -> Any? {
        switch m["was"] as? String {
        case "merken":
            if let name = m["name"] as? String { Speicher.shared.setze(name, m["wert"] as? String) }
            return nil
        case "preise": return await Laden.shared.preise()
        case "kaeufe": return try await Laden.shared.kaeufe(neu: m["neu"] as? Bool ?? false)
        case "kaufe": return await Laden.shared.kaufe(m["id"] as? String ?? "", in: view.window?.windowScene).rawValue
        case "video": return await Werbung.shared.zeige(von: self).rawValue
        case "wahl":
            await Werbung.shared.wahl(von: self)
            return nil
        case "rangstand": return await Rangliste.shared.stand(von: self).rawValue
        case "rangmit": return await Rangliste.shared.mit(m["an"] as? Bool ?? false, von: self).rawValue
        case "rangmelde": return await Rangliste.shared.melde((m["werte"] as? [String: NSNumber] ?? [:]).mapValues(\.intValue))
        case "ranghole":
            return try await Rangliste.shared.hole(m["liste"] as? String ?? "", zeit: m["zeit"] as? String ?? "", freunde: m["freunde"] as? Bool ?? false)
        case "rangauf":
            Rangliste.shared.zeige(m["liste"] as? String ?? "", von: self)
            return nil
        case "seite":
            if let s = Blatt(name: m["name"] as? String ?? "") { present(UINavigationController(rootViewController: s), animated: true) }
            return nil
        default: return nil
        }
    }
}

extension SpielVC: WKScriptMessageHandlerWithReply {
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard m.frameInfo.isMainFrame, m.frameInfo.request.url?.scheme == Dateien.schema, let d = m.body as? [String: Any] else { return replyHandler(nil, "unbekannt") }
        Task { @MainActor in
            do { replyHandler(try await antwort(auf: d), nil) } catch { replyHandler(nil, error.localizedDescription) }
        }
    }
}

extension SpielVC: WKNavigationDelegate {
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(a.request.url?.scheme == Dateien.schema ? .allow : .cancel) // Das Spiel verlässt nie die App
    }

    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { starte() }
}
