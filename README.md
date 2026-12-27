# Kleines Boot

Ein gemütliches Incremental Game im Browser. Du steuerst ein kleines Segelboot, sammelst Treibgut, angelst, tauchst und deckst Stück für Stück drei Seekarten mit über 400 Skills auf.

## Spielen

**Hier geht es los:** https://dg7v6zm9tp-design.github.io/kleines-boot/

- **Handy:** Joystick unten in der Mitte
- **Computer:** Joystick, WASD oder Pfeiltasten, Leertaste für die Böe

Es gibt drei Plätze für Spielstände. Sie liegen im Browser auf deinem Gerät. Wer die Browserdaten löscht, löscht auch die Spielstände.

## Technik

Einfaches HTML, CSS und JavaScript ohne Bauschritt. Zum Ausprobieren auf dem eigenen Rechner reicht `python3 -m http.server`, dann `http://localhost:8000` öffnen.

Die Schriften Alegreya Sans und Caprasimo stehen unter der SIL Open Font License, die Lizenztexte liegen im Ordner `schrift`.

## iPhone und iPad

Im Ordner `app` liegt das Xcode-Projekt für den App Store. Es nimmt beim Bauen das Spiel aus diesem Hauptordner mit. Der Weg in den Store steht Schritt für Schritt in [app/ANLEITUNG.md](app/ANLEITUNG.md). Die eigenen Angaben für Impressum, Datenschutz und Werbung gehören nur in [recht/angaben.json](recht/angaben.json).

Unter „Actions“ lässt sich die App auf einem Mac bei GitHub bauen und prüfen.
