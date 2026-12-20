# KryptoTresor PQC

Die lokale Datei enthält @noble/post-quantum 0.8.0 und @noble/hashes 2.5.0 unter MIT. Die Lizenztexte stehen direkt im HTML. Für den lokalen Tresor werden PBKDF2-HMAC-SHA-512 mit 600.000 Iterationen und AES-256-GCM eingesetzt. Die hybride Übertragung kombiniert ML-KEM-768 mit ECDH P-256 über HKDF-SHA-512. Kein Schutz vor kompromittierten Geräten. Einen öffentlichen Schlüssel vollständig abgleichen und eine Sicherung einschließlich Schlüssel vor dem Wechsel separat aufbewahren.

## Bedienung

Bei gleichzeitiger Bearbeitung schützt der Versionsvergleich den neueren gespeicherten Bestand. Die verschlüsselte Konfliktkopie vor dem Schließen herunterladen und in einem separaten Profil prüfen. Lokale Backups enthalten das Schlüsselpaar. Hybridpakete für Empfänger enthalten Einträge und benötigen die getrennte Sicherung des privaten Schlüssels. Manuelle Sperre und automatische Inaktivitätssperre bleiben aktiv. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Die Kopieraktionen nennen den kopierten Werttyp. Das zeitversetzte Überschreiben der Zwischenablage kann vom Browser verweigert werden. Der Test verwendet eine simulierte Zwischenablage. Vor dem Löschen des geöffneten Eintrags ist eine Bestätigung erforderlich.

## Browser testen

Wähle oben **Browser testen**. Der Test verwendet neue Testschlüssel und prüft Verschlüsselung, Schlüsselerzeugung und die Rechenfunktion für Einmalcodes. Er öffnet keinen Tresor und verändert die Zwischenablage nicht. Den gesonderten PQC-Selbsttest findest du unter **Teilen und sichern**.

**Bestanden** bedeutet, dass ein kurzer Funktionstest gelungen ist. **Erkannt** bedeutet, dass der Browser die Funktion meldet. Bei Einschränkungen findest du neben dem Ergebnis einen Hinweis. Nach einer Änderung der Einstellungen kannst du **Erneut testen** wählen. Die Speicherprobe nutzt eine eigene temporäre Datenbank.

Mit Node.js und Playwright lässt sich der Dialog in Chromium und WebKit über `node tests/browser-check.cjs` prüfen.

## Lokal öffnen

Die Datei `index.html` herunterladen und direkt in einem aktuellen Browser öffnen. Für den Start wird kein Server benötigt. Die Browserdaten hängen vom Profil und vom Speicherort ab. Dateistart und Website können getrennte Bestände haben. Vor einem Browserwechsel wichtige Daten separat sichern.

Für die Demo gilt das öffentlich bekannte Passwort `demo2026`. Nur für Testdaten verwenden. TOTP mit HMAC-SHA-1 ist anhand des [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html) geprüft. Die Prüfungen verwenden ausgewählte [NIST-Vektoren](https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files) für die eingebettete [Noble-Bibliothek](https://github.com/paulmillr/noble-post-quantum). Die Ergebnisse sind kein Sicherheitsaudit.

WebMCP ist deaktiviert.

## Prüfung und Lizenz

Siehe [lokale Tests](docs/TESTS.md) und [Lizenz](LICENSE).

## Nach einem Tab-Absturz

Öffne dieselbe Seite im selben Browserprofil. Bei einer lokalen HTML-Datei verwende den bisherigen Speicherort. Der Tresor startet gesperrt. Entsperre ihn mit dem Masterpasswort und prüfe den letzten gespeicherten Eintrag. Der Browser bewahrt die verschlüsselten Daten auf. Das Masterpasswort, der entsperrte Zustand und unbestätigte Bearbeitungen werden nicht als unverschlüsselte Rettungskopie abgelegt. Warte vor dem Schließen auf den erfolgreichen Speichervorgang und behalte eine aktuelle verschlüsselte Sicherungsdatei.

## Quellen und Lizenzen

Über **Quellen & Lizenzen** findest du die Lizenztexte auch in der heruntergeladenen HTML-Datei. Das [Quellenverzeichnis](docs/QUELLEN.md) trennt eingebettete Bestandteile, Referenzen, Dienste und Prüfwerkzeuge. Die [Testanleitung](docs/TESTS.md) erklärt die Prüfungen zur Wiederherstellung und zur Offline-Ansicht.
