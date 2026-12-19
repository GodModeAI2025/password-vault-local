# Constitution — KryptoTresor (password-vault-local)

## Sicherheits- & Leitprinzipien
1. **Zero-Network & Air-Gap-Ready:** Die Anwendung führt unter keinen Umständen Netzwerkaufrufe aus. Keine CDNs, kein `fetch`, keine Telemetrie.
2. **Standard-Kryptografie statt Eigenbau:** Ausschließlich native W3C **Web Crypto API** (`PBKDF2-SHA256` mit 310.000 Iterationen, `AES-256-GCM`, `HMAC-SHA1` für RFC 6238 TOTP, `crypto.getRandomValues`).
3. **Niemals Klartext auf Platte:** In `IndexedDB`, `localStorage` und `.vault.json`-Exporten wird ausschließlich der authentifizierte Chiffretext (`salt`, `iv`, `ciphertext`) abgelegt.
4. **House Design System:** Klare, ruhige Light-First-Oberfläche (`#f8f8fb`, `#ffffff`, `#221e32`, `#613bd6`, `#12624e`, `#ab2450`).
5. **MIT-Lizenz:** 100 % eigenständiger Vanilla-Code ohne Fremdabhängigkeiten.
