import GameKit
import OSLog
import UIKit

/// Weltweite Bestenlisten über Apples Game Center. Freiwillig: Vor „Mitmachen“ geschieht hier nichts, auch keine Anmeldung.
@MainActor
final class Rangliste: NSObject {
    enum Stand: String { case aus, an, anmelden }

    static let shared = Rangliste()
    static let ids = ["tag", "regatta", "takt", "weit"]
    static let vorne = "kleinesboot." // In App Store Connect heißen sie kleinesboot.tag und so weiter
    private static let merk = "Rangliste"
    private var listen: [String: GKLeaderboard] = [:]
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

    /// Nimmt nur an, was in einer der vier Listen stehen darf. Game Center behält selbst den besten Wert.
    func melde(_ werte: [String: Int]) async -> Bool {
        guard macheMit, GKLocalPlayer.local.isAuthenticated else { return false }
        do {
            for (id, w) in werte where Self.ids.contains(id) && w > 0 {
                try await GKLeaderboard.submitScore(w, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [Self.vorne + id])
            }
            return true
        } catch {
            buch.error("Melden: \(String(reflecting: error), privacy: .public)")
            return false
        }
    }

    func hole(_ id: String, zeit: String, freunde: Bool) async throws -> [String: Any] {
        guard macheMit, GKLocalPlayer.local.isAuthenticated, Self.ids.contains(id) else { throw GKError(.notAuthenticated) }
        do {
            if listen[id] == nil { listen[id] = try await GKLeaderboard.loadLeaderboards(IDs: [Self.vorne + id]).first }
            guard let liste = listen[id] else { throw GKError(.invalidParameter) }
            let spanne: GKLeaderboard.TimeScope = zeit == "heute" ? .today : zeit == "woche" ? .week : .allTime
            let (ich, alle, zahl) = try await liste.loadEntries(for: freunde ? .friendsOnly : .global, timeScope: spanne, range: NSRange(location: 1, length: 10))
            var r: [String: Any] = ["L": alle.map(Self.zeile), "zahl": zahl]
            if let ich { r["ich"] = Self.zeile(ich) }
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
    func zeige(_ id: String, von vc: UIViewController) {
        guard macheMit, GKLocalPlayer.local.isAuthenticated, Self.ids.contains(id) else { return }
        if #available(iOS 18, *) {
            GKAccessPoint.shared.trigger(leaderboardID: Self.vorne + id, playerScope: .global, timeScope: .allTime)
        } else {
            let g = GKGameCenterViewController(leaderboardID: Self.vorne + id, playerScope: .global, timeScope: .allTime)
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
