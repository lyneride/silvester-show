// Feste Texte: Altersstufen, Anleitung, Rechtliches. Alles in [eckigen Klammern] muss vor dem öffentlichen Start ausgefüllt werden.
export const AGE = { kids: ['Kinder', '6 bis 12'], teens: ['Jugend', 'ab 13'], adults: ['Erwachsene', 'ab 18'] };
export const LEITFADEN = `<ol class="guide">
<li><b>Vorher:</b> Gruppe gründen, Alter wählen und Spiele ausschalten, die nicht zu euch passen. Bei Teilnehmern unter 16 das Einverständnis der Eltern holen.</li>
<li><b>Ankommen:</b> QR-Code zeigen. Jeder meldet sich an, zeichnet sich und bekommt seine Geheimmission. Wer kein Handy hat, wird unter „Gruppe einstellen“ eingetragen.</li>
<li><b>Aufwärmen:</b> Mit einem Spiel anfangen, für das ein Handy reicht, zum Beispiel Pantomime oder „Sag’s nicht!“.</li>
<li><b>Mittelteil:</b> Zwei oder drei Spiele reichen. Nach jedem Spiel gibt es genau einen Sieger oder ein Siegerteam.</li>
<li><b>Handys weg:</b> Zwischen den Spielen laufen die Missionen von selbst weiter. Ein Spiel, das alle bindet, hilft gegen das Scrollen.</li>
<li><b>Schluss:</b> Das Finale deckt alle Missionen auf. Beim nächsten Mal startet die Leitung unter „Gruppe einstellen“ ein neues Treffen.</li></ol>
<p>Mit einem Laptop am Fernseher oder Beamer sehen alle die Runde groß. Für Gruppen mit Kindern gilt: Die Leitung startet die Spiele, und Gebetsanliegen sind erst mal aus.</p>`;
const DRAFT = '<p class="trial">Entwurf. Muss vor dem öffentlichen Start geprüft und ausgefüllt werden.</p>';
export const INFO = {
  imprint: `<h2>Impressum</h2>${DRAFT}<p>[Name]<br>[Straße und Hausnummer]<br>[PLZ und Ort]</p><p>E-Mail: [Adresse]</p>`,
  privacy: `<h2>Datenschutz</h2>${DRAFT}
<h3>Wer ist verantwortlich?</h3><p>[Name, Anschrift, E-Mail]</p>
<h3>Was wird gespeichert?</h3><p>Dein Name oder Spitzname, deine Zeichnung, deine Mission, deine Antworten in den Spielen und, nur wenn du willst, dein Gebetsanliegen. Keine E-Mail-Adresse, keine Telefonnummer, keine Werbung, keine Auswertung deines Verhaltens.</p>
<h3>Wer kann das lesen?</h3><p>Alle, die den Link eurer Gruppe haben. Die Inhalte werden auf deinem Handy verschlüsselt, bevor sie verschickt werden. Die Server dazwischen können sie nicht lesen.</p>
<h3>Wohin gehen die Daten?</h3><p>In dieser Testversion über fünf öffentliche Server (nos.lol, relay.primal.net, nostr.mom, offchain.pub, relay.snort.social), die wir nicht betreiben. Sie stehen auch außerhalb der EU und sehen deine IP-Adresse. Die Seite selbst liegt bei GitHub. Auch GitHub sieht deine IP-Adresse.</p>
<h3>Wie lange?</h3><p>Wir bitten die Server, alles nach 30 Tagen ohne Änderung zu löschen. Erzwingen können wir das bei fremden Servern nicht. Auf deinem Handy bleibt deine Anmeldung, bis du die Gruppe verlässt.</p>
<h3>Auf welcher Grundlage?</h3><p>Mit deinem Einverständnis. Gebetsanliegen können etwas über deinen Glauben oder deine Gesundheit verraten, deshalb sind sie freiwillig. Bist du unter 16, müssen deine Eltern einverstanden sein.</p>
<h3>Wie lösche ich meine Daten?</h3><p>Unter „Leute“ auf „Gruppe verlassen“ tippen. Ein Anliegen kannst du auch einzeln löschen. Die Leitung kann die ganze Gruppe beenden. Mit beidem nimmst du dein Einverständnis zurück.</p>
<h3>Deine Rechte</h3><p>Du darfst Auskunft, Berichtigung und Löschung verlangen und dich bei einer Datenschutzbehörde beschweren. Schreib an [E-Mail].</p>`,
  credits: `<h2>Lizenzen</h2><p>Schriften: Fredoka, Lilita One und Rubik Mono One, alle unter der SIL Open Font License 1.1.</p><p>Programmteile: nostr-tools (Unlicense) und qrcode-generator (MIT).</p>`
};
