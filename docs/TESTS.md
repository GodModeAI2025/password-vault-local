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
