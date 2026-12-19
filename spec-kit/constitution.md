# KryptoTresor

Die lokale Datei enthält @noble/post-quantum 0.8.0 und @noble/hashes 2.5.0 unter MIT. Die Lizenztexte stehen direkt im HTML. Für den lokalen Tresor werden PBKDF2-HMAC-SHA-512 mit 600.000 Iterationen und AES-256-GCM eingesetzt. Die hybride Übertragung kombiniert ML-KEM-768 mit ECDH P-256 über HKDF-SHA-512. Kein Schutz vor kompromittierten Geräten. Einen öffentlichen Schlüssel vollständig abgleichen und eine Sicherung einschließlich Schlüssel vor dem Wechsel separat aufbewahren.

Nur lokale Verarbeitung. Keine externen Skripte oder Dienste. Die eingebetteten Bibliotheken bilden die dokumentierte Ausnahme für ML-KEM und SHA-3. Das Design folgt dem Systemmodus.
