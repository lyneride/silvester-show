# Silvester-Show

Partyspiel fürs Handy: Link öffnen, Name und vier Ziffern eingeben, mitspielen.

- Die Seite ist statisch und läuft auf GitHub Pages.
- Die Handys gleichen sich live über öffentliche Nostr-Relays ab. Es gibt genau eine Party (`PARTY` in `src/app.js`). Wer die Seite öffnet und sich anmeldet, ist dabei.
- Texte ändern: `src/content.js`, danach `npm install` und `npm run build`.

## Öffentliche Fassung (Ordner `neu/`, Testversion)

Eigene Gruppen statt einer festen Party. Arbeitstitel „Bunte Runde“, steht einmal als `NAME` in `neu/src/app.js`, dazu in `neu/index.html` und `neu/manifest.webmanifest`.

- Der Gruppencode steht nur im Link hinter dem `#` und wird nie an GitHub geschickt. 10 Zufallszeichen plus 8 Zeichen Prüfsumme der Leitung: So erkennt jedes Handy, wer Einstellungen ändern darf.
- Texte: `neu/src/content.js` und `neu/src/extra.js`. Was für Kinder oder außerhalb von Silvester wegfällt, steht in `neu/src/lists.js`.
- Anleitung, Impressum, Datenschutz: `neu/src/texte.js`. Alles in eckigen Klammern fehlt noch.
- Bauen: `npm run build:neu`.

Vor dem öffentlichen Start: Impressum und Datenschutz ausfüllen und prüfen lassen, eigener Server in der EU statt der öffentlichen Relays (`RELAYS` in `neu/src/net.js`), `noindex` aus `neu/index.html` nehmen.

## Die Campwoche (Ordner `camissio/campwoche/`)

Brettspiel für Camissio-Mitarbeiter: allein mit Computer, an einem Gerät oder online per Link und QR-Code.

- Spielregeln: `regeln.js`, Karten und Orte: `daten.js`, Oberfläche: `spiel.js`, Klänge und Effekte: `fx.js`, Verbindung: `src/netz.js`.
- Bauen: `npm run build:campwoche`.
