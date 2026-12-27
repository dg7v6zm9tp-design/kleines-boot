import GameKit
import OSLog
import UIKit

/// Weltweite Bestenliste für den gesamten Fortschritt über Apples Game Center. Freiwillig: Vor „Mitmachen“ geschieht hier nichts, auch keine Anmeldung.
@MainActor
final class Rangliste: NSObject {
    enum Stand: String { case aus, an, anmelden }

    static let shared = Rangliste()
    static let id = "kleinesboot.fortschritt" // So muss sie auch in App Store Connect heißen
    private static let merk = "Rangliste"
    private var liste: GKLeaderboard?
    private var wartend: [CheckedContinuation<Void, Never>] = []
    private let buch = Logger(subsystem: "kleinesboot", category: "Rangliste")

    var macheMit: Bool { UserDefaults.standard.bool(forKey: Self.merk) }

    func stand(von vc: UIViewController) async -> Stand {
        guard macheMit else { return .aus }
        await anmelden(vc)
        return GKLocalPlayer.local.isAuthenticated ? .an : .anmelden
    }

    func mit(_ an: Bool, von vc: UIViewController) async -> Stand {
        UserDefaults.standard.set(an, forKey: Self.merk)
        return await stand(von: vc)
    }

    /// Apple meldet sich über authenticateHandler, manchmal mehrmals: mit einem Anmeldefenster, mit Erfolg oder mit einem Fehler.
    private func anmelden(_ vc: UIViewController) async {
        guard !GKLocalPlayer.local.isAuthenticated else { return }
        await withCheckedContinuation { c in
            wartend.append(c)
            guard wartend.count == 1 || vc.presentedViewController == nil else { return } // Das Anmeldefenster steht schon da
            let frist = Task {
                try? await Task.sleep(nanoseconds: 20_000_000_000)
                if !Task.isCancelled { fertig() }
            }
            GKLocalPlayer.local.authenticateHandler = { [weak self, weak vc] fenster, fehler in
                Task { @MainActor in
                    frist.cancel()
                    if let fenster, let vc {
                        (vc.presentedViewController ?? vc).present(fenster, animated: true)
                        return
                    }
                    if let fehler { self?.buch.error("Anmelden: \(String(reflecting: fehler), privacy: .public)") }
                    self?.fertig()
                }
            }
        }
    }

    private func fertig() {
        let L = wartend
        wartend = []
        L.forEach { $0.resume() }
    }

    /// Game Center behält selbst den besten Wert.
    func melde(_ punkte: Int) async -> Bool {
        guard macheMit, GKLocalPlayer.local.isAuthenticated, punkte > 0 else { return false }
        do {
            try await GKLeaderboard.submitScore(punkte, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [Self.id])
            return true
        } catch {
            buch.error("Melden: \(String(reflecting: error), privacy: .public)")
            return false
        }
    }

    /// Die ersten zehn, dazu die Plätze um einen selbst: So sieht das Spiel, wer als Nächstes zu überholen ist.
    func hole(freunde: Bool) async throws -> [String: Any] {
        guard macheMit, GKLocalPlayer.local.isAuthenticated else { throw GKError(.notAuthenticated) }
        do {
            if liste == nil { liste = try await GKLeaderboard.loadLeaderboards(IDs: [Self.id]).first }
            guard let liste else { throw GKError(.invalidParameter) }
            let kreis: GKLeaderboard.PlayerScope = freunde ? .friendsOnly : .global
            let (ich, alle, zahl) = try await liste.loadEntries(for: kreis, timeScope: .allTime, range: NSRange(location: 1, length: 10))
            var r: [String: Any] = ["L": alle.map(Self.zeile), "zahl": zahl]
            if let ich {
                r["ich"] = Self.zeile(ich)
                let ab = max(11, ich.rank - 2)
                if ich.rank > 10, let nah = try? await liste.loadEntries(for: kreis, timeScope: .allTime, range: NSRange(location: ab, length: 5)) {
                    r["nah"] = nah.1.map(Self.zeile)
                }
            }
            return r
        } catch {
            buch.error("Holen: \(String(reflecting: error), privacy: .public)")
            throw error
        }
    }

    private static func zeile(_ e: GKLeaderboard.Entry) -> [String: Any] {
        ["p": e.rank, "n": e.player.displayName, "w": e.score, "ich": e.player.gamePlayerID == GKLocalPlayer.local.gamePlayerID]
    }

    /// Apples eigene Ansicht, dort lassen sich auch Spieler melden und das Profil ändern
    func zeige(von vc: UIViewController) {
        guard macheMit, GKLocalPlayer.local.isAuthenticated else { return }
        if #available(iOS 18, *) {
            GKAccessPoint.shared.trigger(leaderboardID: Self.id, playerScope: .global, timeScope: .allTime)
        } else {
            let g = GKGameCenterViewController(leaderboardID: Self.id, playerScope: .global, timeScope: .allTime)
            g.gameCenterDelegate = self
            vc.present(g, animated: true)
        }
    }
}

extension Rangliste: GKGameCenterControllerDelegate {
    nonisolated func gameCenterViewControllerDidFinish(_ g: GKGameCenterViewController) {
        Task { @MainActor in g.dismiss(animated: true) }
    }
}
