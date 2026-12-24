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

### Unterschrift (freiwillig, `ML-DSA-65` + `Ed25519`)

Der Baustein `signatur` ist unverändert eingebettet und stellt die globale Variable `Schutz` bereit. Beide Unterschriften müssen stimmen.

**Schlüssel im Tresor.** `pqcKeyPair.pub.signer` enthält den öffentlichen Teil, `pqcKeyPair.priv.signSecret` den geheimen. `pqcKeyPair.contacts` ist die Liste `{ name, pub, confirmed }`. Alle drei Felder liegen im Schlüsselpaar, weil ältere Fassungen nur `items` und `pqcKeyPair` zurückschreiben. Ohne Unterschriftsschlüssel und Kontakte fehlen sie ganz.

**Paketinhalt.** Verschlüsselt wird ein JSON-Text, der wie bisher mit `kind` und `items` oder `text` beginnt. Dazu kommen:

```text
{"kind":…,"items":…,"signedAt":…,"recipient":…,"sender":{…},"signer":"pruef1.…","signature":"sig1.…"}
```

- Unterschrieben ist der Text ohne die beiden letzten Felder `signer` und `signature`, mit der schließenden Klammer. Der Empfänger schneidet sie ab, prüft genau diesen Text und liest danach nur ihn.
- `recipient` ist der SHA3-256-Wert über ML-KEM- und ECDH-Schlüssel des Empfängers. Er wird mit den eigenen Schlüsseln verglichen. Ein weitergereichtes Paket fällt dadurch auf.
- `sender` enthält den Empfängerschlüssel des Absenders. So zeigt ein unbekannter Absender denselben Fingerabdruck, den er bei sich sieht.
- Der Zweck lautet fest `password-vault-local/paket/1` und geht in die Unterschrift ein. Ändert sich das Format, bekommt er eine neue Nummer.
- `signedAt` ist ein Text im Format von `toISOString`. Jede andere Schreibweise macht die Unterschrift unlesbar.
- Bleibt eines der Felder `signedAt`, `recipient`, `sender`, `signer` oder `signature` ohne vollständige Unterschrift übrig, gilt das Paket als ungültig. Sind alle entfernt, lautet die Anzeige „Ohne Unterschrift“.

Außen am Paket steht nicht, ob oder von wem es unterschrieben ist. Es wird aber rund 12 KB größer, die Länge gibt also einen Hinweis.

**Fingerabdruck.** SHA3-256 über ML-KEM-Schlüssel (1184 Bytes), ECDH-Koordinaten x und y (je 32 Bytes) und dahinter den Unterschriftsschlüssel, falls vorhanden. Angezeigt werden die ersten 128 Bit in acht Gruppen. Ohne Unterschriftsschlüssel zeigt die Ansicht zusätzlich den kurzen ML-KEM-Wert älterer Fassungen. Als bekannter Absender gilt ein Kontakt nur, wenn der volle Wert übereinstimmt. Trägt jemand einen fremden Prüfschlüssel als eigenen ein, bekommt er dessen Pakete daher nicht zugeschrieben.

**Speicherkonflikt.** Änderungen an Schlüsseln und Kontakten laufen über `savePair`. Scheitert das Speichern, setzt die Funktion `pqcKeyPair` auf den vorigen Stand zurück und zeichnet die Ansicht neu. Fingerabdruck, Schlüsseldatei und Unterschrift meinen dadurch immer denselben Schlüssel. Solange `savingPair` gilt, hält ein Klickwächter an `#view-pqc` alle Knöpfe dieser Ansicht an. Ein Schlüssel, dessen Speichern noch scheitern kann, gelangt so in kein Paket und in keinen Export.

**Kontaktdialog.** Alle Felder und Knöpfe außer „Schließen“ liegen im fieldset `ctFields`. Es ist 500 ms nach dem Öffnen und während der Rechnung gesperrt. Der Fokus liegt so lange auf dem Dialog, damit „Schließen“ mit der Tastatur erreichbar bleibt. `saveEncrypted` fragt unmittelbar vor dem Schreiben, in derselben Transaktion, ob der Dialog noch offen ist. Wenn nicht, bricht die Transaktion ab, eine Konfliktkopie entsteht dabei nicht.

**Fremder Text.** Eine unbekannte Kategorie erscheint im Tresor als „Andere Kategorie“, gespeichert bleibt sie im Wortlaut. Titel, Benutzername, URL, Passwort und Notizen in Tresor und Audit sowie Kontaktnamen gibt `foreign` mit Beschriftung und in einem `<bdi>` mit Rahmen aus. Das gilt auch ohne eigenen Unterschriftsschlüssel, denn Pakete zusammenführen kann jeder. Im Prüfvermerk steht der Kontaktname im selben Rahmen.

**Anderes Fenster.** `checkOutdated` vergleicht den gespeicherten Tresor mit dem hier geladenen, und zwar beim Entschlüsseln, beim Einsetzen eines Kontakts und wenn das Fenster den Fokus bekommt. Weicht er ab, gilt bis zum neuen Entsperren kein Kontakt mehr als bekannt. Der eigene Unterschriftsschlüssel bleibt in diesem Fenster nutzbar, bis es gesperrt wird.

**Mehrere Pakete kurz nacheinander.** Nur das zuletzt geöffnete schreibt Inhalt, Herkunft und den Knopf zum Übernehmen in die Ansicht.

## 3. Zero-Network-Garantie
Keine externen Skripte, keine Netzwerkaufrufe (`fetch` / `WebSocket` / `WebRTC` existieren nicht).

## Verhalten nach Verlust des Tabs

Beim Neustart liest die Seite die verschlüsselte Fassung und verlangt erneut das Masterpasswort. Die App legt keinen Klartext-Zwischenspeicher an. Damit auch der Browser keinen anlegt, trägt jedes Feld mit Tresorinhalt `autocomplete="off"`. Am Formular allein genügt das nicht, denn Firefox beachtet es dort bei `textarea` und `select` nicht. Neue Felder brauchen das Attribut ebenfalls. Ein noch unbestätigter Bearbeitungsentwurf und ein noch nicht abgeschlossener Schreibvorgang können beim Verlust des Tabs fehlen. Die Wiederherstellungsprobe prüft das Verhalten im Browser. Sie ist kein kryptografisches Audit.
