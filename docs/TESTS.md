# Test- & Verifikationsplan — KryptoTresor PQC

## 1. Automatisierte Node.js-Verifikation
- [x] NIST-Testvektor `SHA3-256("") === a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a`.
- [x] `ML-KEM-768` KeyGen → Encaps → Decaps über mehrere Durchläufe: `ek.length === 1184`, `dk.length === 2400`, `c.length === 1088`, `ss1 === ss2`.
- [x] Manipulations-Test (1 Bit in `c` kippen): implizite Rückweisung liefert abweichendes Geheimnis (`ss_bad !== ss`).
- [x] JS-Syntaxprüfung via `new Function(script)` fehlerfrei, 0 externe CDN-Links.

## 2. Funktionale Browser-Tests
- **PQC-Selbsttest-Button:** Führt im Browser `ML-KEM-768 + ECDH P-256 + HKDF-SHA-512 + AES-256-GCM` durch und zeigt Übereinstimmung & Millisekunden an.
- **PQC Teilen & Backup:** Eigenen Public Key exportieren, Tresor-Backup für diesen Public Key kapseln, wieder entkapseln → Daten identisch.
- **TOTP & Audit:** Demo-Tresor (`demo2026`) zeigt live aktualisierte 6-stellige TOTP-Codes und Audit-Befunde.

## Standardbibliothek für ML-KEM einsetzen und Sperre härten

Die lokale Datei enthält @noble/post-quantum 0.8.0, @noble/hashes 2.5.0 und @noble/curves 2.5.0 unter MIT. Die Lizenztexte stehen direkt im HTML. Für den lokalen Tresor werden PBKDF2-HMAC-SHA-512 mit 600.000 Iterationen und AES-256-GCM eingesetzt. Die hybride Übertragung kombiniert ML-KEM-768 mit ECDH P-256 über HKDF-SHA-512. Kein Schutz vor kompromittierten Geräten. Den Fingerabdruck eines öffentlichen Schlüssels über einen zweiten Weg abgleichen und eine Sicherung einschließlich Schlüssel vor dem Wechsel separat aufbewahren.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Auswahl in tests/fips203.json enthält je den ersten ML-KEM-768-Fall aus NIST ACVP-Server gen-val/json-files/ML-KEM-{keyGen,encapDecap}-FIPS203/internalProjection.json. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Bei Speicherkonflikten eine verschlüsselte Konfliktkopie anbieten

Bei gleichzeitiger Bearbeitung schützt der Versionsvergleich den neueren gespeicherten Bestand. Die verschlüsselte Konfliktkopie vor dem Schließen herunterladen und in einem separaten Profil prüfen. Lokale Backups enthalten das Schlüsselpaar. Hybridpakete für Empfänger enthalten Einträge und benötigen die getrennte Sicherung des privaten Schlüssels. Manuelle Sperre und automatische Inaktivitätssperre bleiben aktiv. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Auswahl in tests/fips203.json enthält je den ersten ML-KEM-768-Fall aus NIST ACVP-Server gen-val/json-files/ML-KEM-{keyGen,encapDecap}-FIPS203/internalProjection.json. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Kopieraktionen, Sichtbarkeit und Paketinhalt erklären

Die Kopieraktionen nennen den kopierten Werttyp. Das zeitversetzte Überschreiben der Zwischenablage kann vom Browser verweigert werden. Der Test verwendet eine simulierte Zwischenablage. Vor dem Löschen des geöffneten Eintrags ist eine Bestätigung erforderlich.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Auswahl in tests/fips203.json enthält je den ersten ML-KEM-768-Fall aus NIST ACVP-Server gen-val/json-files/ML-KEM-{keyGen,encapDecap}-FIPS203/internalProjection.json. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Bearbeitungsaktionen den Prüfhinweisen zuordnen

Eine neutrale Nummer ordnet jede Schaltfläche ihrem Hinweis zu. Der Test vergleicht die aufgerufenen Einträge und prüft das Entfernen der Hinweise beim Sperren.

## Unterschriebene Pakete prüfen

```sh
node tests/signatur.cjs chromium
node tests/signatur.cjs webkit
node tests/signatur.cjs firefox
node tests/signatur.cjs webkit file faelle
```

Je Browser dauert das etwa vier Minuten. Adresse (`file`, `http`) und Teil (`ablauf`, `faelle`) lassen sich einzeln wählen, dann bleibt jeder Lauf unter zwei Minuten. Ohne Argument laufen Chromium und WebKit nacheinander. Jeder Lauf öffnet die App als Datei und unter `http://localhost`. Die Adresse wird im Test abgefangen, es startet kein Server. Getrennte Tresore tauschen Pakete aus. Geprüft wird:

- Ohne Unterschriftsschlüssel haben Tresor, öffentlicher Schlüssel und Paket genau die bisherigen Felder.
- Schlüssel erzeugen, weitergeben, Kontakt ohne und mit Vergleich, Übernahme, Sperren, Neuladen, Sicherung einspielen, Schlüssel ersetzen und entfernen.
- Drei Fenster mit demselben Tresor: Scheitert das Speichern beim Erzeugen, Ersetzen oder Entfernen eines Schlüssels oder bei einem Kontakt, passen Anzeige, Schlüsseldatei und Paket weiter zusammen, auch nach einem Doppelklick. Die Konfliktkopie enthält den neuen Schlüssel.
- Tresor ersetzen, während ein Paket angezeigt wird: Inhalt, Herkunft und Knopf zum Übernehmen verschwinden gemeinsam.
- Der geheime Teil steht weder in den Browserspeichern noch in der Anzeige oder im Export.
- Angriffe: Inhalt, Zeitpunkt (auch als Zahl oder Liste), Art, beide Teile der Unterschrift, Prüfschlüssel und Zweck einzeln verändert, Unterschrift ganz oder teilweise entfernt, mit fremdem Schlüssel neu unterschrieben, dasselbe Paket zweimal eingelesen, an eine dritte Person weitergereicht, fremder Prüfschlüssel als eigener ausgegeben. Der gespeicherte Tresor bleibt beim Entschlüsseln in jedem Fall unverändert.
- `tests/altbestand.json` enthält Tresor, öffentlichen Schlüssel und Pakete aus der Fassung `8c83ad0`. Sie öffnen weiterhin und tragen den Hinweis „Ohne Unterschrift“.

Der Teil `faelle` prüft Fehler, die eine zweite Durchsicht gefunden hat. Jeder Fall hat einen eigenen Tresor:

- Doppeltipp bei 390 × 640 auf die drei Knöpfe, die den Kontaktdialog öffnen. Der zweite Tipp trifft den Haken oder „Kontakt löschen“ und bewirkt nichts. Zur Kontrolle reagiert dieselbe Stelle nach einer halben Sekunde. In Firefox sind es Mausklicks.
- Haken ändern, schließen, löschen oder einen zweiten Kontakt öffnen, während gespeichert wird. Gespeichert ist, was beim Absenden zu sehen war, oder nach dem Schließen nichts.
- Paket erzeugen und eigenen Schlüssel einfügen, während ein neuer Unterschriftsschlüssel gespeichert wird und das Speichern scheitert. Beides verwendet den neuen Schlüssel nicht.
- Tastatur während des Speicherns: „Schließen“ bleibt erreichbar, danach liegt der Fokus auf der Kontaktliste. Eine abgebrochene Dateiauswahl (nachgestelltes `cancel`) lässt den Sicherungsdialog offen.
- Zwei Pakete kurz nacheinander, das zweite beschädigt oder ungültig. Die Unterschrift des ersten steht nie beim zweiten.
- Kontakt in einem zweiten Fenster gelöscht. Das erste nennt ihn nicht mehr als Absender und setzt ihn nicht mehr als Empfänger ein.
- Unbekannte Kategorien, nachgeahmte Prüfvermerke mit Umkehrzeichen in Titel, Benutzername, URL und Notizen bei 320 Pixel Breite, Richtungszeichen im Kontaktnamen.

Die Prüfsumme des eingebetteten Bausteins wird mitgeprüft. Die Prüfung ist kein kryptografisches Audit.

## Wiederherstellung prüfen

Mit Node.js, Playwright und Chromium in einem frischen, isolierten Browserprofil ausführen. `CHROMIUM_PATH` kann auf eine lokale Chrome-Anwendung zeigen. Der Test lädt die echte HTML-Datei über einen abgefangenen Testursprung, betätigt die Bedienelemente, beendet den Renderer über `Page.crash` und öffnet die App in demselben Profil erneut.

```sh
node tests/session-crash.cjs
node tests/session-crash.cjs --webkit
```

Geprüft wird die Wiederherstellung für den gespeicherten Testeintrag. In WebKit wird der Tab geschlossen. Mit der Option `--pages` wird die veröffentlichte Seite abgerufen und mit der lokalen Datei verglichen. Die Probe entsperrt die zuvor gesperrte Testfassung erneut und sucht in localStorage, sessionStorage und IndexedDB des Testprofils nach unverschlüsselten Prüfwerten. Was der Browser selbst auf die Festplatte schreibt, prüft `tests/eingaben.cjs`.

## Feldinhalte im Browserprofil suchen

```sh
node tests/eingaben.cjs
node tests/eingaben.cjs firefox
```

Der Test startet nacheinander Firefox aus Playwright und das installierte Chrome, beide ohne sichtbares Fenster und mit frischem Profil. Firefox braucht gut drei Minuten, Chrome knapp eine. Die App läuft dabei unter einer abgefangenen https-Adresse, weil Chrome bei einer lokal geöffneten Datei keine Formularvorschläge anlegt. In allen Ansichten und Dialogen muss jedes Feld mit Tresorinhalt selbst `autocomplete="off"` tragen, Felder mit Geheimnissen zusätzlich `spellcheck="false"`. Danach öffnet der Test einen vorhandenen Eintrag, ohne zu tippen, füllt die übrigen Felder aus, speichert einen neuen Eintrag, sperrt und beendet den Browser. Nach jedem Schritt sucht er die Prüfwerte in allen Dateien des Profils, also auch in den Formularvorschlägen und in den gepackten Sitzungsdateien von Firefox.

Als Gegenprobe steht in einem zweiten Tab ein Feld ohne Schutz. Erst wenn dessen Inhalt im Profil auftaucht, zählt ein leeres Suchergebnis. In Firefox reicht das allein nicht, dort muss der Tab der App vorher lange genug vorn stehen. Bei der ungeschützten Fassung `8c83ad0` fehlten getippte Werte nach 6 Sekunden in den Sitzungsdateien, nach 20 Sekunden standen sie darin. Deshalb wartet der Test in Firefox vor jeder Suche 20 Sekunden. Das mit Playwright gelieferte Chromium ohne Fenster schreibt keine Sitzungsdateien, deshalb braucht der Test Chrome. Auch WebKit von Playwright schreibt keine. Safari ist damit nicht geprüft.

## Quellen und Lizenztexte prüfen

Die beiden folgenden Läufe öffnen die Offline-Ansicht mit Touch beziehungsweise Tastatur, vergleichen die aufgeklappten Texte mit den Projektdateien und prüfen Escape, Fokusrückkehr und Linkziel. Das externe Ziel wird lokal abgefangen. Mit `--pages` als letztem Argument prüft der Test die öffentliche Seite und vergleicht die HTML-Datei byteweise.

```sh
node tests/licenses.cjs chromium
node tests/licenses.cjs webkit
```
