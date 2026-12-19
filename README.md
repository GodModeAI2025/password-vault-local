# KryptoTresor PQC — Post-Quantum Zero-Knowledge Passwort- & Geheimnis-Tresor

Eine vollständig offline laufende **Single-File-HTML-Anwendung** zum quantensicheren Verwalten und Teilen von Zugangsdaten, API-Schlüsseln, sicheren Notizen und TOTP-2FA-Codes — mit **AES-256-GCM + PBKDF2-HMAC-SHA-512 (600.000 Iterationen)** im Ruhezustand sowie hybridem **Post-Quantum-Schlüsselaustausch (`ML-KEM-768` / FIPS 203 + natives `ECDH P-256` → `HKDF-SHA-512` → `AES-256-GCM`)**.

## In einer Minute ausprobieren
1. `index.html` direkt im Browser öffnen.
2. Entweder ein eigenes Master-Passwort vergeben oder per Klick den **Demo-Tresor mit Beispieldaten** (Master-Passwort: `demo2026`) starten.
3. Einträge verwalten, live aktualisierte **TOTP-2FA-Codes (RFC 6238)** nutzen, Passwörter/Passphrasen generieren und den **Sicherheits-Audit** prüfen.
4. Im Tab **Post-Quantum Teilen & Backup** ein eigenes Hybrid-PQC-Schlüsselpaar (`ML-KEM-768 + ECDH P-256`) erzeugen, den **PQC-Selbsttest** ausführen oder Geheimnisse bzw. ein komplettes Tresor-Backup für einen Empfänger-Public-Key hybride PQC-verschlüsseln und wieder entschlüsseln.

## Kryptografische Architektur (Post-Quantum Ready)
- **Quantensicherer Ruhezustand (At Rest):** `PBKDF2-HMAC-SHA-512` (**600.000 Iterationen**, 16-Byte-Salt) + `AES-256-GCM` (12-Byte-IV) über die native Web Crypto API — bietet 128 Bit Post-Quantum-Sicherheitsmarge gegen den Grover-Algorithmus.
- **Hybrider Post-Quantum-KEM (`ML-KEM-768` + `ECDH P-256`):**
  - Reine, abhängigkeitsfreie Vanilla-JS-Implementierung von **FIPS 203 `ML-KEM-768`** (Gitter-KEM über `Z_3329` mit NTT/InvNTT und nativem `Keccak-f[1600]` für `SHA3-256`, `SHA3-512`, `SHAKE128`, `SHAKE256`, `ek = 1184 B`, `dk = 2400 B`, `c = 1088 B`).
  - Kombiniert im Hybrid-Modus mit nativem Web Crypto `ECDH P-256` über `HKDF-SHA-512` zu einem 256-Bit `AES-256-GCM`-Sitzungsschlüssel (schützt gegen „Harvest Now, Decrypt Later“).
- **Live PQC-Selbsttest:** Prüft direkt im Browser einen kompletten `KeyGen → Encaps → Decaps → HKDF-SHA-512 → AES-256-GCM`-Durchlauf inkl. Manipulations-Rückweisungs-Test und Laufzeitmessung in ms.
- **TOTP 2FA (RFC 6238):** Echte `HMAC-SHA1`-Berechnung via `crypto.subtle` mit 30-Sekunden-SVG-Countdown-Ring.
- **Passwort- & Passphrase-Generator:** Kryptografisch sicher via `crypto.getRandomValues` ohne Modulo-Bias.
- **Zero-Network-Design:** Keinerlei Netzwerkaufrufe, keine CDNs, kein Tracking.

## Transparenter Sicherheitshinweis
`AES-256-GCM` + `PBKDF2-HMAC-SHA-512` (600.000 Iterationen) gilt nach aktuellem Stand als quantensicher im Ruhezustand. `ML-KEM-768` (FIPS 203) läuft im Hybrid-Modus zusammen mit nativem Web Crypto `ECDH P-256` als reine, auditierbare Zero-Dependency-Vanilla-JS-Implementierung unter MIT-Lizenz.

## Abgedeckte Top-100-Business-Kategorien
- Post-Quantum-fähiger Passwort-Manager & Zugangsdaten-Tresor
- 2FA-Authenticator (TOTP / RFC 6238)
- Asymmetrischer PQC-Geheimnis- & Backup-Austausch
- Passwort-Sicherheits-Audit

## Datenschutz & Lizenz
100 % offline im Browser (`IndexedDB`). Veröffentlicht unter der **MIT-Lizenz** (siehe `LICENSE`).
