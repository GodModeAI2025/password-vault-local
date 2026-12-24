# Architektur-Dokumentation — KryptoTresor PQC

## 1. Symmetrischer Ruhezustand (At Rest)
```json
{
  "version": 2,
  "kdf": "PBKDF2-HMAC-SHA-512",
  "hash": "SHA-512",
  "iterations": 600000,
  "cipher": "AES-256-GCM",
  "salt": "<Base64 16 Bytes>",
  "iv": "<Base64 12 Bytes>",
  "ciphertext": "<Base64 AES-256-GCM>"
}
```

## 2. Hybrides Post-Quantum-Paket (`ML-KEM-768 + ECDH P-256`)
1. **ML-KEM-768 (FIPS 203):** `(c_pq, ss_pq) = MLKEM768.encaps(ek_recipient)` (`ek = 1184 B`, `c_pq = 1088 B`, `ss_pq = 32 B`).
2. **ECDH P-256 (Web Crypto):** Ephemeres Schlüsselpaar erzeugen, `ss_ecdh = deriveBits(ephemeralPriv, recipientEcdhPub, 256)` (`32 B`).
3. **Hybrid Key Combiner:** `IKM = ss_pq || ss_ecdh` (`64 B`) → `HKDF-SHA-512` mit Info `"KryptoTresor-Hybrid-MLKEM768-ECDH-P256-v1"` → 256-Bit `AES-256-GCM`-Schlüssel.
4. **Payload-Verschlüsselung:** Authentifizierte Verschlüsselung von Geheimnis oder Tresor-Backup mit zufälligem 12-Byte-IV.

## 3. Zero-Network-Garantie
Keine externen Skripte, keine Netzwerkaufrufe (`fetch` / `WebSocket` / `WebRTC` existieren nicht).

## Verhalten nach Verlust des Tabs

Beim Neustart liest die Seite die verschlüsselte Fassung und verlangt erneut das Masterpasswort. Die App legt keinen Klartext-Zwischenspeicher an. Damit auch der Browser keinen anlegt, trägt jedes Feld mit Tresorinhalt `autocomplete="off"`. Am Formular allein genügt das nicht, denn Firefox beachtet es dort bei `textarea` und `select` nicht. Neue Felder brauchen das Attribut ebenfalls. Ein noch unbestätigter Bearbeitungsentwurf und ein noch nicht abgeschlossener Schreibvorgang können beim Verlust des Tabs fehlen. Die Wiederherstellungsprobe prüft das Verhalten im Browser. Sie ist kein kryptografisches Audit.
