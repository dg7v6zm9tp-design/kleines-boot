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

    private func starte(_ mehr: [String: String] = [:], rang: Bool = false) throws {
        continueAfterFailure = false
        executionTimeAllowance = 600
        let u = try XCTUnwrap(Bundle(for: Videoweg.self).url(forResource: "stand", withExtension: "json"))
        app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(de)", "-AppleLocale", "de_DE"] + (rang ? [] : ["-Rangliste", "NO"]) // Nur ein Test meldet sich bei Game Center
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

    /// Google zeigt sein Fenster als Webseite. Gesucht wird nach der genauen Beschriftung.
    private func google(_ namen: [String]) -> XCUIElement {
        app.webViews.buttons.matching(NSPredicate(format: "label IN %@", namen)).firstMatch
    }

    private var frage: XCUIElement { dialoge.alerts.firstMatch }
    private var laedt: XCUIElement { app.staticTexts["Das Video wird geladen"] }

    /// Ein laufendes Video liegt über allem: Der Ladehinweis ist weg, und das Spiel hat sich nicht zurückgemeldet
    private func pruefeVideo(_ name: String) {
        let ende = Date().addingTimeInterval(110)
        while Date() < ende, laedt.exists { sleep(1) }
        sleep(4)
        bild(name)
        XCTAssertFalse(laedt.exists, "Das Video lädt nach fast zwei Minuten noch")
        XCTAssertFalse(keinVideo.exists, "Es kam kein Video")
        sleep(10)
        bild(name + " später")
    }

    func testVideoOhneEinwilligungspflicht() throws {
        try starte(["KB_NEU": "1", "KB_GEDULD": "90"])
        bild("Karte")
        knopf("Rückenwind").tap()
        knopf("Wind holen").tap()
        // Zu Googles Test-Kennung gehört eine eigene Erklärseite vor Apples Frage. Für die echte App wird keine angelegt.
        let weiter = google(["Continue", "Weiter"])
        warte(90, auf: [frage, keinVideo, weiter])
        // Der Knopf ist schon zu finden, bevor man ihn sieht. Ein zu frühes Tippen geht verloren.
        for n in 0..<5 where weiter.exists && !frage.exists {
            sleep(4)
            if n == 0 { bild("Googles Erklärung") }
            if weiter.exists, weiter.isHittable, !frage.exists { weiter.tap() }
            warte(20, auf: [frage, keinVideo])
        }
        bild("Apple-Frage")
        XCTAssertTrue(frage.exists, "Apples Frage zum Verfolgen kam nicht")
        frage.buttons.element(boundBy: 1).tap()
        pruefeVideo("Video")
    }

    /// Läuft vor dem Test darüber, Apples Frage ist also noch offen. Wer ablehnt, darf sie trotzdem nicht sehen.
    func testEuropaAblehnen() throws {
        try starte(["KB_NEU": "1", "KB_EWR": "1", "KB_GEDULD": "90"])
        knopf("Rückenwind").tap()
        knopf("Wind holen").tap()
        let nein = google(["Do not consent", "Nicht einwilligen"])
        warte(120, auf: [nein, keinVideo, frage])
        bild("Einwilligung")
        XCTAssertTrue(nein.exists, "Googles Einwilligungsfenster kam nicht")
        XCTAssertFalse(frage.exists, "Apples Frage kam vor der Einwilligung")
        nein.tap()
        let ende = Date().addingTimeInterval(60)
        while Date() < ende, !keinVideo.exists, !frage.exists { sleep(1) }
        bild("Nach dem Ablehnen")
        // Googles Fenster bleibt für den Test auffindbar, auch wenn es längst zu ist. Darum zählt, was danach geschieht.
        XCTAssertFalse(frage.exists, "Apples Frage kam trotz Ablehnung")
        XCTAssertFalse(laedt.exists, "Das Video lädt nach einer Minute noch")
    }

    func testEuropaEinwilligungAendern() throws {
        try starte(["KB_EWR": "1"])
        knopf("Logbuch").tap()
        knopf("Einstellungen").tap()
        let aendern = knopf("Einwilligung für Videos")
        sleep(3)
        // Der Knopf liegt anfangs halb unter „Schließen“: erst die Seite hochschieben
        app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.65)).press(forDuration: 0.1, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3)))
        sleep(2)
        bild("Vor dem Ändern")
        aendern.tap()
        let nein = google(["Do not consent", "Nicht einwilligen"])
        warte(90, auf: [nein, app.alerts.firstMatch])
        bild("Einwilligung ändern")
        XCTAssertTrue(nein.exists, "Die Einwilligung ließ sich nicht noch einmal öffnen")
    }

    /// Auf den Prüfrechnern ist niemand bei Game Center angemeldet. Die App muss das freundlich sagen und weiterlaufen.
    func testBestenliste() throws {
        try starte(rang: true)
        knopf("Logbuch").tap()
        knopf("Bestenliste").tap()
        let mit = knopf("Mitmachen")
        sleep(2)
        bild("Bestenliste")
        mit.tap()
        let nochmal = ding("Noch einmal versuchen")
        warte(60, auf: [nochmal, app.navigationBars.firstMatch])
        sleep(5)
        bild("Bestenliste nach Mitmachen")
        XCTAssertFalse(mit.exists && mit.isHittable, "Mitmachen blieb ohne Wirkung")
        XCTAssertEqual(app.state, .runningForeground)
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
