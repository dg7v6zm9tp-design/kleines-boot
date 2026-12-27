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
        executionTimeAllowance = 600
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

    private var keinVideo: XCUIElement { ding("Gerade ist kein Video da") }

    /// Wartet, bis eines der Dinge da ist, höchstens so viele Sekunden
    private func warte(_ s: Double, auf L: [XCUIElement]) {
        let ende = Date().addingTimeInterval(s)
        while Date() < ende, !L.contains(where: \.exists) { sleep(1) }
    }

    func testVideoOhneEinwilligungspflicht() throws {
        try starte(["KB_GEDULD": "90"])
        bild("Karte")
        knopf("Rückenwind").tap()
        knopf("Wind holen").tap()
        let frage = dialoge.alerts.firstMatch
        warte(90, auf: [frage, keinVideo])
        bild("Apple-Frage")
        XCTAssertTrue(frage.exists, "Apples Frage zum Verfolgen kam nicht")
        frage.buttons.element(boundBy: 1).tap()
        // Ein laufendes Video liegt über allem: Der Ladehinweis ist weg, und das Spiel hat sich nicht zurückgemeldet
        let laedt = app.staticTexts["Das Video wird geladen"]
        let ende = Date().addingTimeInterval(110)
        while Date() < ende, laedt.exists { sleep(1) }
        sleep(3)
        bild("Video")
        XCTAssertFalse(laedt.exists, "Das Video lädt nach fast zwei Minuten noch")
        XCTAssertFalse(keinVideo.exists, "Es kam kein Video")
        sleep(12)
        bild("Video später")
    }

    func testEinwilligungInEuropa() throws {
        try starte(["KB_EWR": "1", "KB_GEDULD": "90"])
        knopf("Rückenwind").tap()
        knopf("Wind holen").tap()
        let ja = app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS[c] 'einwillig' OR label CONTAINS[c] 'consent' OR label CONTAINS[c] 'zustimm'")).firstMatch
        warte(120, auf: [ja, keinVideo])
        bild("Einwilligung")
        XCTAssertTrue(ja.exists, "Googles Einwilligungsfenster kam nicht")
    }

    func testEinstellungen() throws {
        try starte()
        knopf("Logbuch").tap()
        knopf("Einstellungen").tap()
        let schutz = knopf("Datenschutz")
        sleep(3)
        bild("Einstellungen")
        schutz.tap()
        XCTAssertTrue(app.buttons["Fertig"].waitForExistence(timeout: 30))
        sleep(12)
        bild("Datenschutz")
        app.buttons["Fertig"].tap()
    }
}
