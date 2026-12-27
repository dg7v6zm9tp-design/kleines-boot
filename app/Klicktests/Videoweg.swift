import XCTest

/// Geht den Weg zum ersten Video wie ein Mensch und macht dabei Bilder.
final class Videoweg: XCTestCase {
    private var app: XCUIApplication!
    private let dialoge = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    private func bild(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name
        a.lifetime = .keepAlways
        add(a)
    }

    private func starte(_ mehr: [String: String] = [:]) throws {
        continueAfterFailure = false
        let u = try XCTUnwrap(Bundle(for: Videoweg.self).url(forResource: "stand", withExtension: "json"))
        app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(de)", "-AppleLocale", "de_DE"]
        app.launchEnvironment = ["KB_STAND": try String(contentsOf: u, encoding: .utf8)].merging(mehr) { $1 }
        app.launch()
        let weiter = knopf("Weiter"), wind = ding("Rückenwind")
        // Der Simulator zeichnet auf den Prüfrechnern sehr langsam: Geduld, und notfalls noch einmal tippen
        for _ in 0..<4 where !wind.exists {
            if weiter.exists && weiter.isHittable { weiter.tap() }
            _ = wind.waitForExistence(timeout: 30)
        }
        if !wind.exists { bild("hängt") }
        XCTAssertTrue(wind.exists)
    }

    /// Sucht nach der Beschriftung: Knöpfe mit An/Aus-Zustand sind für iOS Schalter, keine Knöpfe
    private func ding(_ name: String) -> XCUIElement {
        app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label == %@", name)).firstMatch
    }

    private func knopf(_ name: String) -> XCUIElement {
        let k = ding(name)
        XCTAssertTrue(k.waitForExistence(timeout: 60), name)
        return k
    }

    private func erlaube() {
        let frage = dialoge.alerts.firstMatch
        guard frage.waitForExistence(timeout: 30) else { return bild("keine Apple-Frage") }
        bild("Apple-Frage")
        frage.buttons.element(boundBy: 1).tap()
    }

    func testVideoOhneEinwilligungspflicht() throws {
        try starte()
        bild("Karte")
        knopf("Rückenwind").tap()
        knopf("Wind holen").tap()
        erlaube()
        sleep(14)
        bild("Video")
        XCTAssertEqual(app.state, .runningForeground)
    }

    func testEinwilligungInEuropa() throws {
        try starte(["KB_EWR": "1"])
        knopf("Rückenwind").tap()
        knopf("Wind holen").tap()
        sleep(12)
        bild("Einwilligung")
        XCTAssertEqual(app.state, .runningForeground)
    }

    func testEinstellungen() throws {
        try starte()
        knopf("Logbuch").tap()
        knopf("Einstellungen").tap()
        bild("Einstellungen")
        knopf("Datenschutz").tap()
        XCTAssertTrue(app.buttons["Fertig"].waitForExistence(timeout: 10))
        sleep(2)
        bild("Datenschutz")
        app.buttons["Fertig"].tap()
    }
}
