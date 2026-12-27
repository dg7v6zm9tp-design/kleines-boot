import GameKit
import StoreKit
import StoreKitTest
import WebKit
import XCTest
@testable import KleinesBoot

/// Läuft in der echten App: Spiel, Spielstand, Käufe und rechtliche Seiten.
@MainActor
final class BootTests: XCTestCase {
    private func spiel() async throws -> SpielVC {
        for _ in 0..<100 {
            let fenster = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.flatMap(\.windows)
            if let vc = fenster.compactMap({ $0.rootViewController.flatMap(Self.suche) }).first,
               (try? await js("return typeof Angebot === 'object' && document.body.dataset.bild === 'titel'", vc)) as? Bool == true { return vc }
            try await Task.sleep(nanoseconds: 200_000_000)
        }
        throw XCTSkip("Spiel nicht gefunden")
    }

    private static func suche(_ vc: UIViewController) -> SpielVC? {
        (vc as? SpielVC) ?? vc.children.lazy.compactMap(suche).first
    }

    private func js(_ text: String, _ vc: SpielVC) async throws -> Any? {
        try await vc.web.callAsyncJavaScript(text, contentWorld: .page)
    }

    private func warte(_ s: Double) async throws { try await Task.sleep(nanoseconds: UInt64(s * 1e9)) }

    func testSpielIstVollstaendig() async throws {
        let vc = try await spiel()
        let echt = try await js("await document.fonts.ready; return [Angebot.echt, document.documentElement.classList.contains('app'), document.fonts.check('20px Caprasimo'), KARTE.length > 400].join()", vc) as? String
        XCTAssertEqual(echt, "true,true,true,true")
        let oben = try await js("return parseFloat(getComputedStyle(document.body).top)", vc) as? Double
        XCTAssertEqual(oben ?? -1, Double(vc.view.safeAreaInsets.top), accuracy: 1)
    }

    func testSpielstandUeberlebtLeerenSpeicher() async throws {
        let vc = try await spiel()
        _ = try await js("localStorage.setItem('kleines-boot-probe', 'Möwe „7“')", vc)
        try await warte(1)
        XCTAssertEqual(Speicher.shared.werte["kleines-boot-probe"], "Möwe „7“")
        _ = try await js("Storage.prototype.clear.call(localStorage)", vc)
        vc.starte()
        try await warte(1)
        _ = try await spiel()
        let da = try await js("return localStorage.getItem('kleines-boot-probe')", vc) as? String
        XCTAssertEqual(da, "Möwe „7“")
        _ = try await js("localStorage.removeItem('kleines-boot-probe')", vc)
        try await warte(0.3)
        XCTAssertNil(Speicher.shared.werte["kleines-boot-probe"])
    }

    func testKaufFreigabeUndErstattung() async throws {
        let laden = try SKTestSession(configurationFileNamed: "Produkte")
        laden.resetToDefaultState()
        laden.clearTransactions()
        laden.disableDialogs = true
        let waren = try await Product.products(for: Laden.ids.map { Laden.vorne + $0 })
        XCTAssertEqual(waren.count, 3, "Der simulierte Laden liefert keine Produkte")
        let vc = try await spiel()
        let preis = try await js("await KleinesBootApp.laden(); return KleinesBootApp.preis('werbefrei')", vc) as? String
        XCTAssertTrue(preis?.contains("4,99") == true || preis?.contains("4.99") == true, preis ?? "kein Preis")
        let kauf = try await js("const r = await Angebot.kaufe('winter'); return r + ',' + Angebot.hat('winter')", vc) as? String
        XCTAssertEqual(kauf, "true,true")
        let hab = try await js("return (await KleinesBootApp.kaeufe(false)).join()", vc) as? String
        XCTAssertEqual(hab, "winter")

        laden.askToBuyEnabled = true
        let wartet = try await js("return await Angebot.kaufe('laternen')", vc) as? String
        XCTAssertEqual(wartet, "wartet")
        let offen = try XCTUnwrap(laden.allTransactions().first { $0.productIdentifier == "kleinesboot.laternen" })
        try laden.approveAskToBuyTransaction(identifier: offen.identifier)
        try await warte(3)
        let spaeter = try await js("return Angebot.hat('laternen')", vc) as? Bool
        XCTAssertEqual(spaeter, true, "Späte Freigabe kommt nicht an")

        let winter = try XCTUnwrap(laden.allTransactions().first { $0.productIdentifier == "kleinesboot.winter" })
        try laden.refundTransaction(identifier: winter.identifier)
        try await warte(3)
        let weg = try await js("await Angebot.zurueck(); return Angebot.hat('winter')", vc) as? Bool
        XCTAssertEqual(weg, false, "Erstattung kommt nicht an")
        laden.clearTransactions()
    }

    func testBestenlisteErstNachMitmachen() async throws {
        UserDefaults.standard.removeObject(forKey: "Rangliste")
        let vc = try await spiel()
        let r = try await js("""
            const g = KleinesBootApp.rang; let hole = 'kam'; try { await g.hole('tag', 'heute', false); } catch { hole = 'abgelehnt'; }
            return [Liste.Welt.da, Liste.Welt.stand, await g.stand(), await g.melde({ tag: 7 }), hole].join()
            """, vc) as? String
        XCTAssertEqual(r, "true,aus,aus,false,abgelehnt")
        XCTAssertNil(GKLocalPlayer.local.authenticateHandler, "Vor „Mitmachen“ darf Game Center nicht gefragt werden")
    }

    func testRechtlicheSeiten() async throws {
        for name in ["hilfe", "datenschutz", "impressum", "lizenzen"] {
            let b = try XCTUnwrap(Blatt(name: name))
            b.loadViewIfNeeded()
            let web = try XCTUnwrap(b.view as? WKWebView)
            var text = ""
            for _ in 0..<50 where text.count < 200 || text.contains("Adresse: .") {
                try await warte(0.1)
                text = (try? await web.callAsyncJavaScript("return document.body ? document.body.innerText : ''", contentWorld: .page) as? String) ?? ""
            }
            XCTAssertGreaterThan(text.count, 200, name)
            // Die Angaben müssen eingesetzt oder als fehlend gemeldet sein, und die Spielschrift muss da sein
            var fertig = false
            for _ in 0..<100 where !fertig {
                try await warte(0.1)
                let js = "return [...document.querySelectorAll('[data-a=name],[data-a=email]')].every(e => e.textContent.trim()) && [...document.fonts].some(f => f.family.includes('Caprasimo') && f.status === 'loaded')"
                fertig = (try? await web.callAsyncJavaScript(js, contentWorld: .page) as? Bool) ?? false
            }
            XCTAssertTrue(fertig, "Angaben oder Schrift fehlen: \(name)")
        }
        XCTAssertNil(Blatt(name: "../index"))
    }

    func testVorDemErstenVideoKeineAbfrage() async throws {
        _ = try await spiel()
        XCTAssertNil(UserDefaults.standard.string(forKey: "IABTCF_TCString"))
        XCTAssertEqual(ProcessInfo.processInfo.environment["KB_STAND"], nil)
    }
}
