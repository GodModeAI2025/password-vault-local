# Aufgabenliste — KryptoTresor PQC

- [x] House Design System, Inline-SVG-Favicon, Responsive & `@media print` umsetzen
- [x] Symmetrische Verschlüsselung auf `PBKDF2-HMAC-SHA-512` (600.000 Iterationen) + `AES-256-GCM` aufrüsten
- [x] Pure Vanilla JS FIPS 203 `ML-KEM-768` (Keccak/SHA3/SHAKE + Z_3329 NTT) implementieren
- [x] Hybrid-KEM (`ML-KEM-768` + natives Web Crypto `ECDH P-256` → `HKDF-SHA-512` → `AES-256-GCM`) umsetzen
- [x] Tab „Post-Quantum Teilen & Backup“ (Public Key Export, Encaps/Encrypt, Decaps/Decrypt, Live-Selbsttest) bauen
- [x] Transparentes PQC-Sicherheitsbadge & ehrlichen Hinweis integrieren
- [x] Master-Passwort Lock-Screen, Demo-Tresor, Auto-Lock, TOTP RFC 6238, Generator & Audit bereitstellen
- [x] Node.js-Verifikation für `ML-KEM-768` KeyGen → Encaps → Decaps + Tamper-Rejection & JS-Syntaxprüfung durchführen
- [x] Unterschriftsschlüssel, Kontakte mit Fingerabdruckvergleich und vier Herkunftsanzeigen beim Entschlüsseln umsetzen
- [x] Angriffe auf unterschriebene Pakete und Altbestand in `tests/signatur.cjs` prüfen
- [x] Gescheitertes Speichern bei mehreren Fenstern und das Ersetzen des Tresors bei angezeigtem Paket prüfen
- [x] Kontaktdialog gegen Doppeltipps und Eingaben während der Rechnung sperren, Schließen bricht das Speichern ab
- [x] Neue Schlüssel bis zum Ende des Speicherns zurückhalten, unbekannte Kategorien und Richtungszeichen in Namen entschärfen
- [x] Fremden Text beschriften und rahmen, in anderen Fenstern gelöschte Kontakte nicht mehr als bekannt zeigen, Herkunft und Inhalt am selben Paket halten
