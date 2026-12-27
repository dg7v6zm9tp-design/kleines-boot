import OSLog
import StoreKit
import UIKit

/// Die drei einmaligen Käufe. Was dem Konto gehört, weiß allein der App Store.
@MainActor
final class Laden {
    enum Ausgang: String { case ja, nein, wartet, fehler }

    static let shared = Laden()
    static let ids = ["werbefrei", "winter", "laternen"]
    static let vorne = "kleinesboot." // Im App Store heißen sie kleinesboot.werbefrei und so weiter
    var beiAenderung: () -> Void = {}
    private var waren: [String: Product] = [:]
    private var lauscht: Task<Void, Never>?

    /// Meldet Käufe, die später oder auf einem anderen Gerät dazukommen, und Erstattungen
    func start() {
        guard lauscht == nil else { return }
        lauscht = Task {
            for await r in Transaction.updates {
                guard case .verified(let t) = r else { continue }
                await t.finish()
                beiAenderung()
            }
        }
    }

    func preise() async -> [String: String] {
        await hole()
        return waren.mapValues { $0.displayPrice }
    }

    func kaufe(_ id: String, in szene: UIWindowScene?) async -> Ausgang {
        await hole()
        guard let ware = waren[id] else { return .fehler }
        do {
            let ergebnis: Product.PurchaseResult
            if #available(iOS 17, *), let szene { ergebnis = try await ware.purchase(confirmIn: szene) } else { ergebnis = try await ware.purchase() }
            switch ergebnis {
            case .success(.verified(let t)):
                await t.finish()
                return .ja
            case .success(.unverified(_, let grund)): return await doch(id, grund)
            case .pending: return .wartet
            case .userCancelled: return .nein
            @unknown default: return .fehler
            }
        } catch StoreKitError.userCancelled { return .nein } catch { return await doch(id, error) }
    }

    /// Reißt die Verbindung kurz vor Schluss ab, kann der Kauf trotzdem gelungen sein. Dann zählt, was der Store sagt.
    private func doch(_ id: String, _ grund: Error) async -> Ausgang {
        Logger(subsystem: "kleinesboot", category: "Laden").error("Kauf \(id, privacy: .public): \(String(reflecting: grund), privacy: .public)")
        return (try? await kaeufe(neu: false))?.contains(id) == true ? .ja : .fehler
    }

    /// neu: Der Mensch hat „Käufe wiederherstellen“ getippt. Nur dann darf der Store nach der Anmeldung fragen.
    func kaeufe(neu: Bool) async throws -> [String] {
        if neu { try await AppStore.sync() }
        var hab: [String] = []
        for await r in Transaction.currentEntitlements {
            if case .verified(let t) = r, t.revocationDate == nil, t.productID.hasPrefix(Self.vorne) { hab.append(String(t.productID.dropFirst(Self.vorne.count))) }
        }
        return Self.ids.filter(hab.contains)
    }

    private func hole() async {
        guard waren.count < Self.ids.count, let L = try? await Product.products(for: Self.ids.map { Self.vorne + $0 }) else { return }
        for p in L { waren[String(p.id.dropFirst(Self.vorne.count))] = p }
    }
}
