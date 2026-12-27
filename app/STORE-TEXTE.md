# Texte für App Store Connect

Zum Kopieren. In Klammern steht, wie viele Zeichen Apple erlaubt.

## Name (30)

Kleines Boot

## Untertitel (30)

Gemütlich segeln und sammeln

## Werbetext (170)

Neu: das Frühlingsfest. Sammle treibende Ostereier, bring sie zu den Inseln und verdien dir Andenken für Boot und Insel.

## Beschreibung (4000)

Fahr hinaus, sammle, was das Meer dir schenkt, und zeichne damit eine Seekarte, die noch niemand kennt.

„Kleines Boot“ ist ein gemütliches Spiel für zwischendurch und für lange Abende. Jede Ausfahrt dauert nur kurz. Du steuerst mit einem Joystick unten auf dem Bildschirm, sammelst Treibgut, angelst, tauchst und kommst mit voller Ladung heim. Was du mitbringst, macht dein Boot besser und deckt Stück für Stück die Karte auf.

• Drei Seekarten mit über 400 Skills
• Immer neue Mechaniken: Tauchen, Regatta, Aufträge, Aquarium, Hafenbank, Sonntagsmarkt und mehr
• Ein Hafendorf, das mit dir wächst, und eine Insel, die du selbst einrichtest
• Meereswesen, die zu Freunden werden
• Ein Kalender mit Jahreszeiten und vier Festen. Jede Ausfahrt ist ein Tag
• Eine weltweite Bestenliste für deinen Fortschritt, wenn du magst: über Game Center, freiwillig
• Drei Spielstände auf einem Gerät
• Spielbar ohne Internet und ohne Konto

Keine Energie, die ausgeht. Keine Wartezeiten. Keine Werbung, die von selbst startet.

Das Spiel ist ohne Käufe vollständig. Wer möchte, kann freiwillig ein kurzes Werbevideo ansehen und bekommt dafür zum Beispiel eine doppelte Ladung. Drei einmalige Käufe machen das Spiel bequemer oder hübscher: „Ohne Videos“, „Winterhafen“ und „Laternenfest“. Es gibt kein Abo.

## Schlüsselwörter (100)

incremental,idle,segeln,insel,angeln,skilltree,meer,hafen,entspannt,offline,sammeln,tauchen

## Neu in dieser Version

Beim ersten Hochladen gibt es dieses Feld nicht.

## Adressen

- Support-URL: https://dg7v6zm9tp-design.github.io/kleines-boot/recht/hilfe.html
- Marketing-URL: https://dg7v6zm9tp-design.github.io/kleines-boot/
- Datenschutz-URL: https://dg7v6zm9tp-design.github.io/kleines-boot/recht/datenschutz.html

## Käufe

Alle drei: Typ „Nicht verbrauchbar“, Sprache Deutsch.

| Produkt-ID | Referenzname | Anzeigename (30) | Beschreibung (45) | Vorschlag |
|---|---|---|---|---|
| `kleinesboot.werbefrei` | Ohne Videos | Ohne Videos | Alle Belohnungen sofort, ganz ohne Video | 4,99 € |
| `kleinesboot.winter` | Winterhafen | Winterhafen | Schmuck für Boot, Insel und Hafen | 2,99 € |
| `kleinesboot.laternen` | Laternenfest | Laternenfest | Schmuck für Boot, Insel und Hafen | 2,99 € |

Als Bild für die Prüfung reicht bei jedem Kauf `laden/pruefung-kiosk.png`.

## Bestenliste

| Feld | Eintrag |
|---|---|
| Art | klassische Bestenliste |
| Kennung (Leaderboard ID) | `kleinesboot.fortschritt` |
| Referenzname | Fortschritt |
| Format | ganze Zahl |
| Wertung | bester Wert („Best Score“) |
| Sortierung | von hoch nach niedrig („High to Low“) |
| Grenzen | 1 bis 1000000 |
| Sprache | Deutsch, Anzeigename „Fortschritt“ |
| Einheit | Einzahl „Punkt“, Mehrzahl „Punkte“ |

Ein Bild ist nicht nötig. Die Grenzen halten nur grob geschummelte Werte fern. Mach sie später nicht enger: Apple löscht dann alles, was darüber liegt.

## Notiz für die Prüfung

```
Kleines Boot is a complete offline game. No account or login is needed. The interface is in German.

How to play: tap "Ablegen", drag the joystick at the bottom to steer, collect driftwood. After each trip, tap "Zur Seekarte" to spend what you collected.

In-app purchases (3 non-consumables): after 10 trips, open "Logbuch" (top right) > "Kiosk". "Restore purchases" is under "Logbuch" > "Einstellungen" > "Käufe wiederherstellen".

Rewarded videos are strictly optional. From the 5th trip on, tap "Ladung verdoppeln" (double the cargo) at the end of a trip. The first tap starts this order: consent form (EEA, UK, Switzerland), then the App Tracking Transparency prompt, then the video. Nothing is requested before that first tap. If someone declines consent in the consent form, the tracking prompt is not shown.

AdMob only finishes its app review once the app is live on the App Store. Until then a video may not be available. The app then shows a short message ("Gerade ist kein Video da") and the game remains fully playable.

The leaderboard (Game Center, overall progress) is optional. After 3 trips, open "Logbuch" > "Bestenliste" and tap "Mitmachen" (join). Before that tap the app does not contact Game Center. "Nicht mehr mitmachen" stops it again. There are no prizes or rewards.

Privacy policy, imprint and support: "Logbuch" > "Einstellungen".
```
