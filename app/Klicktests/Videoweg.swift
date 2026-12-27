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
        knopf("Ablegen").tap()
        XCTAssertTrue(app.webViews.buttons["Rückenwind"].waitForExistence(timeout: 20))
    }

    private func knopf(_ name: String) -> XCUIElement {
        let k = app.webViews.buttons[name].firstMatch
        XCTAssertTrue(k.waitForExistence(timeout: 20), name)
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
        let reiter = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label == 'Einstellungen'")).firstMatch
        XCTAssertTrue(reiter.waitForExistence(timeout: 10))
        reiter.tap()
        bild("Einstellungen")
        knopf("Datenschutz").tap()
        XCTAssertTrue(app.buttons["Fertig"].waitForExistence(timeout: 10))
        sleep(2)
        bild("Datenschutz")
        app.buttons["Fertig"].tap()
    }
}
