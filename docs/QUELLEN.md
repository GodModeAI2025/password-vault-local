# KryptoTresor PQC · Quellen und Lizenzen

Die Schaltfläche **Quellen & Lizenzen** öffnet die Hinweise direkt in der HTML-Datei. Der Aufruf lädt keine Ressourcen nach. Links zu den Originalquellen führen aus der Anwendung heraus.

## Eigenes Projekt

Der eigene Anwendungscode steht unter der [MIT-Lizenz](../LICENSE). Copyright (c) 2026 Mark Zimmermann / HTML-Only Business Apps Suite.

## Enthaltene Quellen

| Quelle | Lizenz | Verwendung |
| --- | --- | --- |
| [@noble/post-quantum 0.8.0](https://github.com/paulmillr/noble-post-quantum) | MIT | Paul Miller. ML-KEM für den lokalen Schlüsselaustausch und ML-DSA für Unterschriften. |
| [@noble/hashes 2.5.0](https://github.com/paulmillr/noble-hashes) | MIT | Paul Miller. Hashfunktionen für die eingebetteten Bibliotheken. |
| [@noble/curves 2.5.0](https://github.com/paulmillr/noble-curves) | MIT | Paul Miller. Ed25519 für Unterschriften. |

Die [drei MIT-Texte](NOBLE-LIZENZEN.txt) stehen auch im Quelltext der eingebetteten Module und in der Offline-Ansicht.

Der Baustein für Unterschriften (`signatur.min.js`) ist wortgleich eingebettet. Seine SHA-256-Prüfsumme lautet `b3fe38a077151ace57e468267e3ea88c4dd31efc107a819a41939c5ad332526e`. `tests/signatur.cjs` vergleicht sie.

## Zeichen und externe Dienste

Das GitHub-Zeichen verlinkt auf das jeweilige Repository. GitHub und das GitHub-Logo sind Marken von GitHub, Inc. [GitHub Brand Toolkit](https://brand.github.com/foundations/logo).

## Orientierung, Formate und Schnittstellen

Die folgenden Projekte dienen als Referenzen für Aufbau, Gestaltung und Prüfung. Die genannten Lizenzen betreffen die jeweiligen Vorlagen. Sie werden hier getrennt von mitgelieferten Komponenten aufgeführt.

- [Echo](https://github.com/GodModeAI2025/Echo/blob/main/LICENSE) · MIT
- [CollaborationDraw](https://github.com/GodModeAI2025/CollaborationDraw/blob/main/LICENSE) · Apache-2.0
- [Apple Design Skill · Dick Wu](https://github.com/dickwu/apple-design-skill/blob/main/LICENSE) · MIT
- [Apple Design · Emil Kowalski](https://github.com/emilkowalski/skills/blob/main/LICENSE) · MIT

Technische und fachliche Referenzen. Die Links führen zu den jeweiligen Herausgebern. Die Dokumente und ihre Originaltexte sind keine mitgelieferten Bibliotheken.

- [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204](https://csrc.nist.gov/pubs/fips/204/final)
- [Ed25519 · RFC 8032](https://www.rfc-editor.org/rfc/rfc8032)
- [Web Cryptography API](https://www.w3.org/TR/WebCryptoAPI/)
- [TOTP · RFC 6238](https://www.rfc-editor.org/rfc/rfc6238)

## Entwicklung und Nachprüfung

Die folgenden Werkzeuge werden separat installiert. Ihre Lizenzen beziehen sich auf die Werkzeuge. Für die Benutzung der HTML-Datei ist keine Installation nötig.

- [axe-core](https://github.com/dequelabs/axe-core) · MPL-2.0
- [Playwright](https://github.com/microsoft/playwright) · Apache-2.0
- [Node.js](https://github.com/nodejs/node/blob/main/LICENSE) · MIT und separate Komponententexte

Zum Prüfen der lokalen Ansicht siehe [Browser- und Funktionstests](TESTS.md).
