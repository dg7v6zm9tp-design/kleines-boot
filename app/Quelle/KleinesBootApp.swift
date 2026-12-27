import SwiftUI

@main
struct KleinesBootApp: App {
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            Spiel()
                .ignoresSafeArea()
                .statusBarHidden()
                .persistentSystemOverlays(.hidden)
                .defersSystemGestures(on: .bottom) // Der Joystick liegt unten
        }
        .onChange(of: phase) { neu in
            if neu != .active { Speicher.shared.sofort() }
        }
    }
}

private struct Spiel: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> SpielVC { SpielVC() }
    func updateUIViewController(_ vc: SpielVC, context: Context) {}
}
