# „Kleines Boot“ in den App Store bringen

Das Xcode-Projekt ist fertig. Von dir braucht es Konten, deine Angaben und ein paar Klicks bei Apple und Google. Alle Texte zum Kopieren stehen in [STORE-TEXTE.md](STORE-TEXTE.md), die Bilder liegen im Ordner [laden](laden).

Fang mit Schritt 1 und 2 am selben Tag an: Die Prüfung deiner Person und deiner Kontaktdaten kann bei Apple dauern.

## 1. Apple-Entwicklerkonto

1. Schalte für deinen Apple Account die Zwei-Faktor-Authentifizierung ein.
2. Melde dich als Einzelperson beim [Apple Developer Program](https://developer.apple.com/programs/enroll/) an. Es kostet 99 US-Dollar im Jahr, der Preis in Euro steht bei der Anmeldung.
3. Dein echter Name erscheint später als Verkäufer im App Store. Ein Postfach reicht Apple als Adresse bei der Anmeldung nicht.

## 2. Verträge und Händlerstatus

In [App Store Connect](https://appstoreconnect.apple.com) im Bereich für Verträge, Steuern und Bankverbindung („Business“). Die Knöpfe können bei dir etwas anders heißen als hier, Apple und Google benennen sie öfter um.

1. Vertrag für kostenpflichtige Apps annehmen, dazu Bankverbindung und Steuerformulare. Ohne ihn lassen sich Käufe weder testen noch verkaufen.
2. Händlerstatus nach dem [Digital Services Act](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/) angeben. Du entscheidest das selbst. Apple nennt Käufe und Werbung aber ausdrücklich als Zeichen dafür, dass jemand Händler ist. Als Händler stehen deine Adresse, Telefonnummer und E-Mail in der EU auf der Seite der App.
3. Wer möchte, beantragt das [Small Business Program](https://developer.apple.com/app-store/small-business-program/). Dann behält Apple 15 statt 30 Prozent.

## 3. AdMob für die Videos

1. Konto auf [admob.google.com](https://admob.google.com) anlegen.
2. „Apps“, „App hinzufügen“: iOS, noch nicht in einem Store gelistet, Name „Kleines Boot“. Du bekommst eine **App-ID** mit Tilde (~).
3. In der App einen Anzeigenblock „Mit Prämie“ anlegen. Du bekommst eine **ID mit Schrägstrich** (/).
4. „Datenschutz & Mitteilungen“, „Europäische Bestimmungen“: Mitteilung für diese App erstellen, Sprache Deutsch, Datenschutz-URL aus STORE-TEXTE.md, mit den drei Auswahlmöglichkeiten Einwilligen, Nicht einwilligen und Optionen verwalten. Dann aktivieren. **Ohne diese Mitteilung kommen in Europa keine Videos.**
5. Die Mitteilung zu „IDFA“ nicht anlegen. Apples Frage zeigt die App selbst, und zwar erst nach der Einwilligung.

## 4. Deine Angaben eintragen

Es gibt genau eine Stelle: [recht/angaben.json](../recht/angaben.json). Auf GitHub öffnen, Stift antippen, ausfüllen, „Commit changes“.

Damit füllen sich Impressum, Datenschutzerklärung und Hilfe im Netz und in der App. Alles darin ist öffentlich und bleibt auch im Verlauf des Repos sichtbar. Bei Impressum und Datenschutz muss das so sein.

Solange etwas fehlt, baut Xcode keine Fassung für den App Store und nennt dir, was fehlt.

## 5. App auf dem Mac öffnen

1. Xcode aus dem Mac App Store laden. Du brauchst mindestens Version 26, ab April 2027 Version 27 ([Apples Vorgaben](https://developer.apple.com/app-store/submitting/)).
2. Repo holen: im Terminal `git clone https://github.com/dg7v6zm9tp-design/kleines-boot.git`
3. `app/KleinesBoot.xcodeproj` öffnen. Beim ersten Mal lädt Xcode Googles Pakete.
4. Links auf „KleinesBoot“, dann „Signing & Capabilities“, dort dein Team wählen. „Game Center“ steht dort schon.
5. Oben ein iPhone auswählen und auf ▶ drücken.

Beim Ausprobieren über ▶ siehst du immer Googles Testvideos, und Käufe kosten nichts. Solange deine AdMob-Kennung fehlt, kommen auch die Fenster zur Einwilligung aus Googles Beispiel, auf Englisch und mit einer zusätzlichen Erklärseite. Die weltweite Bestenliste füllt sich erst, wenn du die Listen in App Store Connect angelegt hast (Schritt 6). Zeigt der Kiosk dabei keine Preise, wähle „Product“, „Scheme“, „Edit Scheme“, „Run“, „Options“ und bei „StoreKit Configuration“ die Datei `Produkte.storekit`.

## 6. App in App Store Connect anlegen

„Apps“, „+“, „Neue App“: iOS, Name „Kleines Boot“, Sprache Deutsch, Bundle-ID `io.github.dg7v6zm9tp-design.kleines-boot`, SKU `kleinesboot`. Die Bundle-ID steht in der Liste, sobald du in Xcode dein Team gewählt hast. Ist der Name schon vergeben, nimm einen Zusatz wie „Kleines Boot: Seekarte“.

Danach ausfüllen:

| Wo | Was |
|---|---|
| App-Informationen | Kategorie Spiele, dazu „Gelegenheitsspiele“ und „Simulation“ |
| Inhaltsrechte | Ja, die App enthält Inhalte Dritter (freie Schriften, Werbung), und du hast die nötigen Rechte |
| Bestenlisten | siehe unten bei „Bestenlisten“ |
| Preis | Kostenlos |
| Verfügbarkeit | Deutschland, Österreich, Schweiz. Das Spiel gibt es nur auf Deutsch, und andere Länder haben eigene Regeln |
| Texte und Bilder | aus STORE-TEXTE.md und dem Ordner `laden` |
| Notiz für die Prüfung | aus STORE-TEXTE.md, auf Englisch |
| Anmeldung für die Prüfung | nicht nötig, das Häkchen entfernen |
| Verschlüsselung | keine Frage, das steht schon in der App |

### Altersfreigabe

Bei allen Fragen „Nein“ oder „Keine“, mit zwei Ausnahmen, Werbung und Wettbewerbe:

- **Werbung: Ja**
- Lootboxen: Nein. Es gibt keine Zufallsinhalte für Geld.
- Glücksspiel, auch simuliertes: Nein. Hafenbank und Sonntagsmarkt sind Spielgeld ohne Einsatz.
- Nutzerinhalte, Nachrichten, soziale Medien, freier Internetzugang: Nein
- Wettbewerbe: „Selten“. Apple meint damit auch Ranglisten. Hier sind sie freiwillig, ohne Preise und Belohnung und nur ein kleiner Teil des Spiels. Das ist meine Einschätzung, Apple nennt keine feste Grenze. Mit „Häufig“ käme 13+ heraus.
- Speziell für Kinder: Nein. In der Kategorie „Für Kinder“ wären diese Werbevideos nicht erlaubt.

Danach sollte 4+ herauskommen. Das Spiel fordert bei Google nur Werbung an, die für alle geeignet ist.

### Datenschutz-Angaben

„Ja, wir erfassen Daten“. Die App selbst sammelt nichts. Die folgenden Angaben kommen von Googles Werbepaket, so wie Google sie im Paket beschreibt:

| Datenart | Zwecke | Mit der Person verknüpft | Tracking |
|---|---|---|---|
| Ungefährer Standort | Werbung Dritter, eigene Werbung, Analyse, App-Funktion | Ja | Nein |
| Geräte-ID | Werbung Dritter, eigene Werbung, Analyse | Ja | **Ja** |
| Produktinteraktion | Werbung Dritter, eigene Werbung, Analyse, App-Funktion | Ja | Nein |
| Werbedaten | Werbung Dritter, eigene Werbung, Analyse | Ja | Nein |
| Absturzdaten | Analyse | Nein | Nein |
| Leistungsdaten | Werbung Dritter, eigene Werbung, Analyse, App-Funktion | Nein | Nein |
| Andere Diagnosedaten | Werbung Dritter, eigene Werbung, Analyse | Nein | Nein |

Für die Bestenlisten kommt eine Zeile dazu. Apple schreibt, dass du nicht angeben musst, was Apple selbst erfasst, nennt Game Center dabei aber nicht. Weil du die Ranglisten in App Store Connect einsehen kannst, ist die vorsichtige Antwort besser:

| Datenart | Zwecke | Mit der Person verknüpft | Tracking |
|---|---|---|---|
| Gameplay-Inhalte (Gameplay Content) | App-Funktion | Ja | Nein |

Die erste Tabelle gilt für die eingebauten Fassungen (Mobile Ads 13.13.0, User Messaging Platform 3.1.0). Bringst du sie später auf einen neuen Stand, vergleich die Tabelle mit dem Datenschutzbericht, den Xcode aus dem Archiv erstellt.

### Bestenlisten

Links in der App auf „Game Center“, dann viermal eine **klassische** Bestenliste anlegen, keine wiederkehrende. „Heute“ und „Diese Woche“ rechnet Apple bei klassischen Listen selbst aus. Kennungen, Namen und Grenzen stehen in STORE-TEXTE.md. Die Kennungen müssen genau stimmen und lassen sich später nicht mehr ändern.

Setz bei der Version 1.0 außerdem das Häkchen bei „Game Center“. Die Listen gehen [zusammen mit der ersten Fassung](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-game-center-components) zur Prüfung.

Steht einmal ein geschummelter Wert in einer Liste, kannst du ihn in App Store Connect [entfernen oder den Spieler sperren](https://developer.apple.com/help/app-store-connect/configure-game-center/manage-scores-and-players).

### Käufe

„In-App-Käufe“, dreimal „+“, Typ „Nicht verbrauchbar“. Alles Nötige steht in STORE-TEXTE.md. Die Produkt-IDs müssen genau stimmen. Die Käufe gibst du [zusammen mit der ersten Fassung](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/) zur Prüfung.

## 7. Hochladen und selbst testen

1. In Xcode oben „Any iOS Device“ wählen, dann „Product“, „Archive“.
2. „Distribute App“, „App Store Connect“, „Upload“.
3. Nach etwa einer Viertelstunde steht die Fassung in App Store Connect unter „TestFlight“. Lade dich dort selbst ein.
4. **Trag dein iPhone in AdMob unter „Einstellungen“, „Testgeräte“ ein, bevor du über TestFlight ein Video antippst.** Wer eigene echte Anzeigen antippt, riskiert die Sperre des Kontos.

Prüf auf dem iPhone:

- [ ] Joystick, Ton und Pause fühlen sich gut an, nichts liegt unter der Kamera
- [ ] „Rückenwind“ zeigt erst die Einwilligung, dann Apples Frage, dann ein Video
- [ ] Nach „Nicht einwilligen“ kommt Apples Frage nicht
- [ ] Ein Kauf klappt, und nach dem Löschen und Neuladen der App holt „Käufe wiederherstellen“ ihn zurück
- [ ] Im Logbuch unter „Einstellungen“ stehen Impressum und Datenschutz mit deinen Angaben
- [ ] Im Logbuch unter „Bestenliste“ klappt „Mitmachen“, und nach einer Fahrt des Tages stehst du in der Liste
- [ ] Im Flugmodus läuft alles außer Videos, Käufen und der weltweiten Bestenliste

## 8. Einreichen

Bei der Version 1.0 die hochgeladene Fassung, die drei Käufe und die vier Bestenlisten auswählen, dann „Zur Prüfung hinzufügen“ und abschicken.

## 9. Sobald die App im Store steht

1. In AdMob bei der App den Eintrag im App Store verknüpfen. Google prüft sie dann, meist in zwei bis drei Tagen. **Bis dahin liefert Google Videos nur eingeschränkt.** Das Spiel sagt dann freundlich, dass gerade keins da ist.
2. Google verlangt außerdem eine [app-ads.txt](https://support.google.com/admob/answer/14538460?hl=de) auf deiner Entwicklerseite. Sie muss ganz oben unter der Adresse liegen, nicht im Unterordner des Spiels:
   - Leg auf GitHub ein zweites öffentliches Repo an, das genau `dg7v6zm9tp-design.github.io` heißt.
   - Leg darin eine Datei `app-ads.txt` mit der einen Zeile an, die AdMob dir unter „App-ads.txt“ zeigt.

## Neue Fassungen

In Xcode unter „General“ die Version erhöhen (zum Beispiel 1.1) und bei jedem Hochladen auch „Build“. Das Spiel selbst kommt beim Bauen von allein aus dem Hauptordner in die App. Es gibt also nur eine Fassung zu pflegen.

## Bitte beachten

- Datenschutzerklärung und Impressum passen zu dem, was die App tut. Sie sind aber keine Rechtsberatung. Lass sie im Zweifel prüfen.
- Mit Käufen und Werbung nimmst du Geld ein. Ob du dafür ein Gewerbe anmelden musst, klärst du am besten vorher mit deiner Gemeinde oder einer Steuerberatung.
- Schalte in AdMob oder im Spiel nichts dazu, was in der Datenschutzerklärung nicht vorkommt.
