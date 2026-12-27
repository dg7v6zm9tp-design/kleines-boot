import Foundation

/// Zweitschrift der Spielstände in einer Datei der App. Sie gehört zur Datensicherung des Geräts.
final class Speicher {
    static let shared = Speicher()
    private(set) var werte: [String: String]
    private let datei: URL
    private var geplant = false

    init(ordner: URL = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]) {
        datei = ordner.appendingPathComponent("spielstand.json")
        try? FileManager.default.createDirectory(at: ordner, withIntermediateDirectories: true)
        werte = (try? Data(contentsOf: datei)).flatMap { try? JSONDecoder().decode([String: String].self, from: $0) } ?? [:]
        #if DEBUG
        if let t = ProcessInfo.processInfo.environment["KB_STAND"] { werte = ["kleines-boot": t] } // Für die Klicktests
        #endif
    }

    func setze(_ name: String, _ wert: String?) {
        guard name.hasPrefix("kleines-boot"), werte[name] != wert else { return }
        werte[name] = wert
        guard !geplant else { return }
        geplant = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.sofort() }
    }

    func sofort() {
        guard geplant else { return }
        geplant = false
        if let d = try? JSONEncoder().encode(werte) { try? d.write(to: datei, options: .atomic) }
    }
}
