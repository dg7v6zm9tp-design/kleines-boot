import AppTrackingTransparency
import GoogleMobileAds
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
                Task { try? await Task.sleep(nanoseconds: 15_000_000_000); gib(.leer) }
                if let v = try? await RewardedAd.load(with: Self.block, request: Request()) { gib(.da(v)) } else { gib(.leer) }
            }
        }
    }

    /// Holt einmal je App-Start die Einwilligung ab. Ohne Netz zählt die letzte Entscheidung.
    private func erlaubt(von vc: UIViewController, weiter: () -> Bool) async -> Bool {
        let info = ConsentInformation.shared
        if !gefragt {
            do {
                try await info.requestConsentInfoUpdate(with: Self.anfrage())
                guard weiter() else { return false }
                try await ConsentForm.loadAndPresentIfRequired(from: vc)
                gefragt = true
            } catch {}
        }
        guard weiter(), info.canRequestAds else { return false }
        if ATTrackingManager.trackingAuthorizationStatus == .notDetermined, Self.darfVerfolgenFragen {
            _ = await ATTrackingManager.requestTrackingAuthorization()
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
        do {
            try await ConsentInformation.shared.requestConsentInfoUpdate(with: Self.anfrage())
            if ConsentInformation.shared.privacyOptionsRequirementStatus == .required {
                try await ConsentForm.presentPrivacyOptionsForm(from: vc)
                gefragt = true
            } else {
                melde("Hier ist keine Einwilligung nötig", "In deinem Land fragt die App nicht danach. Ob Werbung dich verfolgen darf, entscheidest du in den iOS-Einstellungen unter „Datenschutz & Sicherheit“, „Tracking“.", vc)
            }
        } catch { melde("Das hat nicht geklappt", "Dafür brauchst du Internet. Versuch es später noch einmal.", vc) }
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

    init(auf v: UIView) {
        super.init(frame: v.bounds)
        autoresizingMask = [.flexibleWidth, .flexibleHeight]
        backgroundColor = UIColor(named: "Tinte")?.withAlphaComponent(0.72)
        let rad = UIActivityIndicatorView(style: .large)
        rad.color = .white
        rad.startAnimating()
        let text = UILabel()
        text.text = "Das Video wird geladen"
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
