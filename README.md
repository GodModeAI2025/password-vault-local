# KryptoTresor PQC

Die lokale Datei enthält @noble/post-quantum 0.8.0 und @noble/hashes 2.5.0 unter MIT. Die Lizenztexte stehen direkt im HTML. Für den lokalen Tresor werden PBKDF2-HMAC-SHA-512 mit 600.000 Iterationen und AES-256-GCM eingesetzt. Die hybride Übertragung kombiniert ML-KEM-768 mit ECDH P-256 über HKDF-SHA-512. Kein Schutz vor kompromittierten Geräten. Einen öffentlichen Schlüssel vollständig abgleichen und eine Sicherung einschließlich Schlüssel vor dem Wechsel separat aufbewahren.

## In einer Minute ausprobieren
1. `index.html` direkt im Browser öffnen.
2. Entweder ein eigenes Master-Passwort vergeben oder per Klick den **Demo-Tresor mit Beispieldaten** (Master-Passwort: `demo2026`) starten.
3. Einträge verwalten, live aktualisierte **TOTP-2FA-Codes (RFC 6238)** nutzen, Passwörter/Passphrasen generieren und den **Sicherheits-Audit** prüfen.
4. Im Tab **Post-Quantum Teilen & Backup** ein eigenes Hybrid-PQC-Schlüsselpaar (`ML-KEM-768 + ECDH P-256`) erzeugen, den **PQC-Selbsttest** ausführen oder Geheimnisse bzw. ein komplettes Tresor-Backup für einen Empfänger-Public-Key hybride PQC-verschlüsseln und wieder entschlüsseln.

## Kryptografische Architektur (Post-Quantum Ready)
- **Lokale Speicherung** mit PBKDF2-HMAC-SHA-512 und AES-256-GCM.
- **Hybrider Post-Quantum-KEM (`ML-KEM-768` + `ECDH P-256`):**
  - [ML-KEM-768](https://github.com/paulmillr/noble-post-quantum) ist offline eingebettet.
  - Kombiniert im Hybrid-Modus mit nativem Web Crypto `ECDH P-256` über `HKDF-SHA-512` zu einem 256-Bit `AES-256-GCM`-Sitzungsschlüssel (schützt gegen „Harvest Now, Decrypt Later“).
- Der Selbsttest prüft den hybriden Ablauf mit einem temporären Schlüsselpaar.
- **TOTP 2FA (RFC 6238):** Echte `HMAC-SHA1`-Berechnung via `crypto.subtle` mit 30-Sekunden-SVG-Countdown-Ring.
- **Passwort- & Passphrase-Generator:** Kryptografisch sicher via `crypto.getRandomValues` ohne Modulo-Bias.
- **Zero-Network-Design:** Keinerlei Netzwerkaufrufe, keine CDNs, kein Tracking.

## Transparenter Sicherheitshinweis
Die Tests prüfen Interoperabilität mit ausgewählten Vektoren aus [NIST ACVP](https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files) und [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html). Kein Sicherheitsaudit und keine Zertifizierung.

## Abgedeckte Top-100-Business-Kategorien
- Post-Quantum-fähiger Passwort-Manager & Zugangsdaten-Tresor
- 2FA-Authenticator (TOTP / RFC 6238)
- Asymmetrischer PQC-Geheimnis- & Backup-Austausch
- Passwort-Sicherheits-Audit

## Datenschutz & Lizenz
100 % offline im Browser (`IndexedDB`). Veröffentlicht unter der **MIT-Lizenz** (siehe `LICENSE`).
