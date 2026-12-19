# Aufgabenliste — KryptoTresor PQC

- [x] House Design System, Inline-SVG-Favicon, Responsive & `@media print` umsetzen
- [x] Symmetrische Verschlüsselung auf `PBKDF2-HMAC-SHA-512` (600.000 Iterationen) + `AES-256-GCM` aufrüsten
- [x] Pure Vanilla JS FIPS 203 `ML-KEM-768` (Keccak/SHA3/SHAKE + Z_3329 NTT) implementieren
- [x] Hybrid-KEM (`ML-KEM-768` + natives Web Crypto `ECDH P-256` → `HKDF-SHA-512` → `AES-256-GCM`) umsetzen
- [x] Tab „Post-Quantum Teilen & Backup“ (Public Key Export, Encaps/Encrypt, Decaps/Decrypt, Live-Selbsttest) bauen
- [x] Transparentes PQC-Sicherheitsbadge & ehrlichen Hinweis integrieren
- [x] Master-Passwort Lock-Screen, Demo-Tresor, Auto-Lock, TOTP RFC 6238, Generator & Audit bereitstellen
- [x] Node.js-Verifikation für `ML-KEM-768` KeyGen → Encaps → Decaps + Tamper-Rejection & JS-Syntaxprüfung durchführen
