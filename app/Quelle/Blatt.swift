import UIKit
import WebKit

/// Zeigt Hilfe, Datenschutz, Impressum und Lizenzen. Die Seiten liegen in der App und gehen auch ohne Netz.
final class Blatt: UIViewController, WKNavigationDelegate {
    private let start: URL

    init?(name: String) {
        guard ["hilfe", "datenschutz", "impressum", "lizenzen"].contains(name) else { return nil }
        start = URL(string: "\(Dateien.schema)://spiel/recht/\(name).html")!
        super.init(nibName: nil, bundle: nil)
        navigationItem.rightBarButtonItem = UIBarButtonItem(title: "Fertig", primaryAction: UIAction { [weak self] _ in self?.dismiss(animated: true) })
    }

    required init?(coder: NSCoder) { nil }

    override func loadView() {
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Dateien(), forURLScheme: Dateien.schema)
        let web = WKWebView(frame: .zero, configuration: c)
        web.navigationDelegate = self
        web.allowsBackForwardNavigationGestures = true
        web.load(URLRequest(url: start))
        view = web
    }

    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url, u.scheme != Dateien.schema else { return decisionHandler(.allow) }
        if ["https", "mailto"].contains(u.scheme) { UIApplication.shared.open(u) }
        decisionHandler(.cancel)
    }
}
