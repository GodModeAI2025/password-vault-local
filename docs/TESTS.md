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

Die lokale Datei enthält @noble/post-quantum 0.8.0 und @noble/hashes 2.5.0 unter MIT. Die Lizenztexte stehen direkt im HTML. Für den lokalen Tresor werden PBKDF2-HMAC-SHA-512 mit 600.000 Iterationen und AES-256-GCM eingesetzt. Die hybride Übertragung kombiniert ML-KEM-768 mit ECDH P-256 über HKDF-SHA-512. Kein Schutz vor kompromittierten Geräten. Einen öffentlichen Schlüssel vollständig abgleichen und eine Sicherung einschließlich Schlüssel vor dem Wechsel separat aufbewahren.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Auswahl in tests/fips203.json enthält je den ersten ML-KEM-768-Fall aus NIST ACVP-Server gen-val/json-files/ML-KEM-{keyGen,encapDecap}-FIPS203/internalProjection.json. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Bei Speicherkonflikten eine verschlüsselte Konfliktkopie anbieten

Bei gleichzeitiger Bearbeitung schützt der Versionsvergleich den neueren gespeicherten Bestand. Die verschlüsselte Konfliktkopie vor dem Schließen herunterladen und in einem separaten Profil prüfen. Lokale Backups enthalten das Schlüsselpaar. Hybridpakete für Empfänger enthalten Einträge und benötigen die getrennte Sicherung des privaten Schlüssels. Manuelle Sperre und automatische Inaktivitätssperre bleiben aktiv. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Auswahl in tests/fips203.json enthält je den ersten ML-KEM-768-Fall aus NIST ACVP-Server gen-val/json-files/ML-KEM-{keyGen,encapDecap}-FIPS203/internalProjection.json. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Kopieraktionen, Sichtbarkeit und Paketinhalt erklären

Die Kopieraktionen nennen den kopierten Werttyp. Das zeitversetzte Überschreiben der Zwischenablage kann vom Browser verweigert werden. Der Test verwendet eine simulierte Zwischenablage. Vor dem Löschen des geöffneten Eintrags ist eine Bestätigung erforderlich.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Auswahl in tests/fips203.json enthält je den ersten ML-KEM-768-Fall aus NIST ACVP-Server gen-val/json-files/ML-KEM-{keyGen,encapDecap}-FIPS203/internalProjection.json. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Bearbeitungsaktionen den Prüfhinweisen zuordnen

Eine neutrale Nummer ordnet jede Schaltfläche ihrem Hinweis zu. Der Test vergleicht die aufgerufenen Einträge und prüft das Entfernen der Hinweise beim Sperren.
