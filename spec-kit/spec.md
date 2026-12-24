# Produkt-Spezifikation — KryptoTresor PQC

## 1. Zielsetzung
Ein vollständig lokaler Passwort-, Secrets- und 2FA-Tresor im Browser mit `AES-256-GCM + PBKDF2-HMAC-SHA-512 (600.000 Iterationen)` sowie hybridem Post-Quantum-Schlüsselaustausch (`ML-KEM-768` FIPS 203 + `ECDH P-256` → `HKDF-SHA-512` → `AES-256-GCM`).

## 2. User Stories
- **US-01 Tresor entsperren & sperren:** Master-Passwort schützt den lokalen Tresor mit `PBKDF2-HMAC-SHA-512` (600.000 Iterationen) + `AES-256-GCM`, inkl. Auto-Lock-Timer und Sofort-Sperre.
- **US-02 Einträge & TOTP 2FA:** Verwaltung von Logins, API-Keys und Notizen inkl. RFC-6238-TOTP-Codes mit 30s-Countdown-Ring und Zwischenablage-Auto-Clear.
- **US-03 Generator & Sicherheits-Audit:** Kryptografischer Passwort-/Passphrase-Generator sowie Audit für schwache/wiederverwendete Passwörter und fehlende 2FA.
- **US-04 Post-Quantum Teilen & Backup:** Erzeugen/Exportieren eines Hybrid-PQC-Public-Keys (`ML-KEM-768 + ECDH P-256`), Kapseln/Verschlüsseln von Geheimnissen oder Tresor-Backups für fremde/eigene Public Keys sowie Entkapseln/Entschlüsseln empfangener PQC-Pakete.
- **US-05 Live PQC-Selbsttest:** Ein Klick führt einen vollständigen `ML-KEM-768 + ECDH P-256 + HKDF-SHA-512 + AES-256-GCM`-Roundtrip inkl. Manipulationsprüfung aus und meldet Ergebnis & Dauer in ms.
- **US-06 Absender nachweisen:** Auf Wunsch unterschreibt der Anwender Pakete mit `ML-DSA-65` und `Ed25519`. Kontakte mit verglichenem Fingerabdruck erscheinen beim Entschlüsseln mit Namen. Pakete mit unbekanntem Schlüssel und ohne Unterschrift werden so benannt, ungültige abgewiesen. Ohne Unterschriftsschlüssel ändert sich der Paketinhalt nicht, ohne Kontakte auch der Tresorinhalt nicht.
