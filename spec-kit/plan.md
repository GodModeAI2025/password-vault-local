# Technischer Umsetzungsplan — KryptoTresor PQC

## Phase 1: Symmetrische Quantenresistenz (At Rest)
- Upgrade der KDF auf `PBKDF2-HMAC-SHA-512` mit **600.000 Iterationen** (abwärtskompatibel beim Lesen alter Envelopes über das gespeicherte `hash`-/`iterations`-Feld).
- `AES-256-GCM` mit 16-Byte-Salt und 12-Byte-IV pro Speichervorgang.

## Phase 2: Pure Vanilla JS FIPS 203 `ML-KEM-768` & Hybrid-KEM
- Implementierung von `Keccak-f[1600]` (`SHA3-256`, `SHA3-512`, `SHAKE128`, `SHAKE256`) mit 64-Bit-`BigInt`-Lanes.
- Implementierung der NTT/InvNTT über `Z_3329`, Komprimierung/Dekomprimierung, `SampleNTT`, `SamplePolyCBD2`, `K-PKE` und `ML-KEM-768` (`KeyGen`, `Encaps`, `Decaps` mit konstanter impliziter Rückweisung).
- Hybrid-Kombination mit nativem Web Crypto `ECDH P-256` → Konkatenation `ss_mlkem || ss_ecdh` → `HKDF-SHA-512` → `AES-256-GCM`.

## Phase 3: UI „Post-Quantum Teilen & Backup“ & Verifikation
- Neuer Tab mit Schlüsselpaar-Verwaltung (privat verschlüsselt im Tresor gespeichert), Verschlüsselungs-/Entschlüsselungs-Konsole für Einzelgeheimnisse & Komplett-Backups sowie Live-PQC-Selbsttest.
- Node.js-Verifikation von `SHA3-256`-Testvektor und `ML-KEM-768`-Roundtrips.

## Phase 4: Unterschriebene Pakete
- Baustein `signatur` (`ML-DSA-65` + `Ed25519`) unverändert einbetten. CSP und Verschlüsselungsverfahren bleiben.
- Unterschrift im verschlüsselten Inhalt über Einträge, Zeitpunkt, Empfängerschlüssel und festen Zweck. Geprüft werden dieselben Bytes, die danach gelesen werden.
- Unterschriftsschlüssel und Kontakte im Schlüsselpaar des Tresors ablegen, damit ältere Fassungen sie beim Speichern behalten.
- Fingerabdruck auf alle Teile des öffentlichen Schlüssels ausweiten.
