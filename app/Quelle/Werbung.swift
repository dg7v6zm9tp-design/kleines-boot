import AppTrackingTransparency
import GoogleMobileAds
import OSLog
import UIKit
import UserMessagingPlatform

/// Freiwillige Belohnungsvideos. Reihenfolge: Einwilligung, Apples Frage zum Verfolgen, erst dann Google AdMob.
/// Vor dem ersten Antippen eines Videos geschieht hier nichts, auch keine Verbindung ins Netz.
@MainActor
final class Werbung: NSObject {
    enum Ausgang: String { case ja, nein, leer }
    private enum Fund { case da(RewardedAd), leer, abbruch }

    static let shared = Werbung()
    private var laeuft = false, gefragt = false, gestartet = false, belohnt = false
    private var schluss: CheckedContinuation<Void, Never>?
    private let buch = Logger(subsystem: "kleinesboot", category: "Werbung")

    /// Beim Entwickeln immer Googles Testvideo: Eigene echte Anzeigen anzutippen kann das AdMob-Konto kosten.
    static let block: String = {
        #if DEBUG
        return "ca-app-pub-3940256099942544/1712485313"
        #else
        guard let d = try? Data(contentsOf: Dateien.wurzel.appendingPathComponent("recht/angaben.json")),
              let a = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { return "" }
        return a["admob_video_id"] as? String ?? ""
        #endif
    }()

    /// So viele Sekunden darf ein Video laden. Der Simulator auf den Prüfrechnern ist viel langsamer als jedes iPhone.
    private static let geduld: UInt64 = {
        #if DEBUG
        if let s = ProcessInfo.processInfo.environment["KB_GEDULD"], let n = UInt64(s) { return n }
        #endif
        return 15
    }()

    func zeige(von vc: UIViewController) async -> Ausgang {
        guard !laeuft else { return .nein }
        laeuft = true
        defer { laeuft = false }
        let blatt = Warteblatt(auf: vc.view)
        let fund = await suche(von: vc, blatt: blatt)
        blatt.removeFromSuperview()
        switch fund {
        case .abbruch: return .nein
        case .leer: return .leer
        case .da(let video):
            belohnt = false
            video.fullScreenContentDelegate = self
            await withCheckedContinuation { c in
                schluss = c
                video.present(from: vc) { self.belohnt = true }
            }
            return belohnt ? .ja : .nein
        }
    }

    private func suche(von vc: UIViewController, blatt: Warteblatt) async -> Fund {
        await withCheckedContinuation { c in
            var offen = true
            let gib: (Fund) -> Void = { f in
                guard offen else { return }
                offen = false
                c.resume(returning: f)
            }
            blatt.beiAbbruch = { gib(.abbruch) }
            Task {
                guard await erlaubt(von: vc, weiter: { offen }) else { return gib(.leer) }
                guard offen else { return }
                Task { try? await Task.sleep(nanoseconds: Self.geduld * 1_000_000_000); gib(.leer) }
                do { gib(.da(try await RewardedAd.load(with: Self.block, request: Request()))) } catch {
                    buch.error("Laden: \(String(reflecting: error), privacy: .public)")
                    gib(.leer)
                }
            }
        }
    }

    /// Holt einmal je App-Start die Einwilligung ab. Ohne Netz zählt die letzte Entscheidung.
    private func erlaubt(von vc: UIViewController, weiter: () -> Bool) async -> Bool {
        let info = ConsentInformation.shared
        #if DEBUG
        if !gefragt, ProcessInfo.processInfo.environment["KB_NEU"] != nil { info.reset() }
        #endif
        if !gefragt {
            do {
                try await info.requestConsentInfoUpdate(with: Self.anfrage())
                guard weiter() else { return false }
                try await ConsentForm.loadAndPresentIfRequired(from: vc)
                gefragt = true
            } catch { buch.error("Einwilligung: \(String(reflecting: error), privacy: .public)") }
        }
        buch.notice("Einwilligung: Stand \(info.consentStatus.rawValue), darf laden \(info.canRequestAds)")
        guard weiter(), info.canRequestAds else { return false }
        if ATTrackingManager.trackingAuthorizationStatus == .notDetermined, Self.darfVerfolgenFragen {
            let a = await ATTrackingManager.requestTrackingAuthorization()
            buch.notice("Verfolgen: \(a.rawValue)")
        }
        if !gestartet {
            gestartet = true
            MobileAds.shared.requestConfiguration.maxAdContentRating = .general // Nur Werbung, die für alle geeignet ist
            await MobileAds.shared.start()
        }
        return true
    }

    /// Wer die Einwilligung ablehnt, wird nicht noch einmal nach dem Verfolgen gefragt.
    /// Das erste Zeichen steht für „Informationen auf dem Gerät speichern oder abrufen“.
    private static var darfVerfolgenFragen: Bool {
        let d = UserDefaults.standard
        return d.integer(forKey: "IABTCF_gdprApplies") != 1 || d.string(forKey: "IABTCF_PurposeConsents")?.first == "1"
    }

    private static func anfrage() -> RequestParameters {
        let p = RequestParameters()
        #if DEBUG
        if ProcessInfo.processInfo.environment["KB_EWR"] != nil {
            let d = DebugSettings()
            d.geography = .EEA
            p.debugSettings = d
        }
        #endif
        return p
    }

    /// Einwilligung noch einmal ansehen oder widerrufen
    func wahl(von vc: UIViewController) async {
        guard !laeuft else { return }
        laeuft = true
        let blatt = Warteblatt(auf: vc.view, text: "Einen Moment")
        var offen = true
        blatt.beiAbbruch = { [weak blatt] in offen = false; blatt?.removeFromSuperview() }
        defer { laeuft = false; blatt.removeFromSuperview() }
        do {
            try await ConsentInformation.shared.requestConsentInfoUpdate(with: Self.anfrage())
            if ConsentInformation.shared.privacyOptionsRequirementStatus == .required {
                // Google lädt das Fenster erst nach der Abfrage oben. Bis es da ist, meldet jeder Versuch einen Fehler.
                for rest in stride(from: 14, through: 0, by: -1) where offen {
                    do {
                        try await ConsentForm.presentPrivacyOptionsForm(from: vc)
                        gefragt = true
                        return
                    } catch {
                        buch.error("Einwilligung ändern, noch \(rest) Versuche: \(String(reflecting: error), privacy: .public)")
                        if rest == 0 { throw error }
                        try? await Task.sleep(nanoseconds: 1_000_000_000)
                    }
                }
            } else if offen {
                melde("Hier ist keine Einwilligung nötig", "In deinem Land fragt die App nicht danach. Ob Werbung dich verfolgen darf, entscheidest du in den iOS-Einstellungen unter „Datenschutz & Sicherheit“, „Tracking“.", vc)
            }
        } catch { if offen { melde("Das hat nicht geklappt", "Dafür brauchst du Internet. Versuch es später noch einmal.", vc) } }
    }

    private func melde(_ titel: String, _ text: String, _ vc: UIViewController) {
        let a = UIAlertController(title: titel, message: text, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Gut", style: .default))
        vc.present(a, animated: true)
    }
}

extension Werbung: FullScreenContentDelegate {
    func adDidDismissFullScreenContent(_ ad: FullScreenPresentingAd) { ende() }
    func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) { ende() }

    private func ende() {
        schluss?.resume()
        schluss = nil
    }
}

/// „Video wird geladen“ mit Ausweg
private final class Warteblatt: UIView {
    var beiAbbruch: () -> Void = {}

    init(auf v: UIView, text wort: String = "Das Video wird geladen") {
        super.init(frame: v.bounds)
        autoresizingMask = [.flexibleWidth, .flexibleHeight]
        backgroundColor = UIColor(named: "Tinte")?.withAlphaComponent(0.72)
        let rad = UIActivityIndicatorView(style: .large)
        rad.color = .white
        rad.startAnimating()
        let text = UILabel()
        text.text = wort
        text.textColor = .white
        text.font = .preferredFont(forTextStyle: .headline)
        var c = UIButton.Configuration.filled()
        c.title = "Abbrechen"
        c.baseBackgroundColor = .white
        c.baseForegroundColor = UIColor(named: "Tinte")
        c.cornerStyle = .large
        c.buttonSize = .large
        let knopf = UIButton(configuration: c, primaryAction: UIAction { [weak self] _ in self?.beiAbbruch() })
        let s = UIStackView(arrangedSubviews: [rad, text, knopf])
        s.axis = .vertical
        s.alignment = .center
        s.spacing = 20
        s.translatesAutoresizingMaskIntoConstraints = false
        addSubview(s)
        NSLayoutConstraint.activate([s.centerXAnchor.constraint(equalTo: centerXAnchor), s.centerYAnchor.constraint(equalTo: centerYAnchor)])
        accessibilityViewIsModal = true
        v.addSubview(self)
    }

    required init?(coder: NSCoder) { fatalError("nicht vorgesehen") }
}
