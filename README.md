# KryptoTresor PQC

Die lokale Datei enthält @noble/post-quantum 0.8.0, @noble/hashes 2.5.0 und @noble/curves 2.5.0 unter MIT. Die Lizenztexte stehen direkt im HTML. Für den lokalen Tresor werden PBKDF2-HMAC-SHA-512 mit 600.000 Iterationen und AES-256-GCM eingesetzt. Die hybride Übertragung kombiniert ML-KEM-768 mit ECDH P-256 über HKDF-SHA-512. Kein Schutz vor kompromittierten Geräten. Den Fingerabdruck eines öffentlichen Schlüssels über einen zweiten Weg abgleichen und eine Sicherung einschließlich Schlüssel vor dem Wechsel separat aufbewahren.

## Reste aus früheren Fassungen löschen

In dieser README stand, unbestätigte Bearbeitungen würden nicht unverschlüsselt abgelegt. Das war falsch. Bis zur Fassung vom 21. Dezember 2026 merkten sich Chrome und Firefox die Feldinhalte, um eine Sitzung wiederherstellen zu können, und schrieben sie lesbar in das Browserprofil auf der Festplatte. Das betraf Titel, Benutzername, URL, Passwort, TOTP-Geheimnis und Notizen eines Eintrags, auch wenn er nur geöffnet wurde. Ebenso die Suche und die Textfelder unter **Teilen und sichern**. Beim Speichern landeten die einzeiligen Felder, darunter das Passwort, außerdem dauerhaft in den Formularvorschlägen. In Firefox geschah das immer, in Chrome auf der Website und ohne das TOTP-Geheimnis. Sperren half dagegen nicht. Das Masterpasswort steht in einem Passwortfeld und war nicht betroffen.

Diese Fassung verbietet den Browsern das Merken. Nachgemessen ist das mit Firefox 162 und Chrome 159, Safari ist ungeprüft. Hast du die HTML-Datei heruntergeladen, ersetze sie. Alte Reste löschst du selbst:

1. Unter **Backup** eine verschlüsselte Sicherung herunterladen. Danach alle Tabs mit der App schließen, den Browser beenden und neu starten.
2. Firefox: Im Menü **Chronik** den Punkt **Neueste Chronik löschen…** wählen, dann **Gesamter Zeitraum**. Haken bei **Browser- und Download-Chronik** und **Gespeicherte Formularinformationen** setzen, alle anderen wegnehmen.
3. Chrome: Im Dreipunkt-Menü **Browserdaten löschen** wählen, dann unter **Mehr** die Auswahl **Gesamte Zeit**. Haken bei **Browserverlauf** und, unter **Mehr anzeigen**, bei **Autofill-Formulardaten** setzen, alle anderen wegnehmen ([Hilfe von Google](https://support.google.com/chrome/answer/2392709?hl=de&co=GENIE.Platform%3DDesktop)). Beende Chrome danach und starte es noch einmal. Erst dabei verschwindet die letzte Sitzungsdatei.

Der Haken bei **Cookies und Website-Daten**, in Chrome **Cookies und andere Websitedaten**, löscht den Tresor selbst. Beide Browser setzen ihn von sich aus, nimm ihn also weg. Dein übriger Verlauf verschwindet mit, in Chrome auch gespeicherte Adressen und Zahlungskarten. Bist du in Chrome angemeldet, gilt das auch für deine anderen Geräte. Sicherungskopien des Browserprofils, etwa in einem Systembackup, bleiben unberührt.

Hast du Geheimnisse in einem fremden oder gemeinsam genutzten Browserprofil eingegeben oder geöffnet, ersetze sie. Das gilt auch für TOTP-Geheimnisse und Recovery-Codes.

## Bedienung

Bei gleichzeitiger Bearbeitung schützt der Versionsvergleich den neueren gespeicherten Bestand. Die verschlüsselte Konfliktkopie vor dem Schließen herunterladen und in einem separaten Profil prüfen. Lokale Backups enthalten das Schlüsselpaar, den Unterschriftsschlüssel und die Kontakte. Beim Zusammenführen kommen nur Einträge dazu. Hybridpakete für Empfänger enthalten Einträge und benötigen die getrennte Sicherung des privaten Schlüssels. Manuelle Sperre und automatische Inaktivitätssperre bleiben aktiv. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Die Kopieraktionen nennen den kopierten Werttyp. Das zeitversetzte Überschreiben der Zwischenablage kann vom Browser verweigert werden. Der Test verwendet eine simulierte Zwischenablage. Vor dem Löschen des geöffneten Eintrags ist eine Bestätigung erforderlich.

## Absender geteilter Pakete nachweisen

Pakete lassen sich auf Wunsch unterschreiben. Ab Werk ist das aus, und ohne eigenen Unterschriftsschlüssel haben Pakete dieselben Felder wie vorher. Der Tresor auch, solange du keinen Kontakt speicherst.

1. Unter **Teilen und sichern** den Knopf **Unterschriftsschlüssel erzeugen** wählen. Der geheime Teil liegt nur im verschlüsselten Tresor.
2. Den öffentlichen Schlüssel neu weitergeben. Er enthält jetzt auch den Teil zum Prüfen der Unterschrift, und der Fingerabdruck hat sich geändert. Kontakte, die ihn schon verglichen haben, müssen das erneut tun. Der Dateiname der exportierten Schlüsseldatei enthält dann den neuen Fingerabdruck.
3. Neue Pakete werden unterschrieben, solange der Haken **Mit meinem Unterschriftsschlüssel unterschreiben** gesetzt ist.

Wer Pakete empfängt, fügt den öffentlichen Schlüssel der Person unter 2 ein und wählt **Als Kontakt speichern**. Den Namen vergibst du selbst. Der Kontakt gilt erst als bekannt, wenn du den Fingerabdruck über einen zweiten Weg verglichen und den Haken gesetzt hast. Nimm dafür nicht den Weg, auf dem der Schlüssel gekommen ist. Der Fingerabdruck umfasst ML-KEM, ECDH und den Unterschriftsschlüssel. Das Feld `fingerprint` in der Schlüsseldatei gilt nur für den ML-KEM-Teil und taugt nicht zum Vergleich. Zum Vergleichen brauchen beide Seiten diese Fassung der App, ältere zeigen nur den kurzen Wert. Solange du keinen Unterschriftsschlüssel hast, steht er zur Zuordnung neben deinem Fingerabdruck.

Der Kontaktdialog nimmt in der ersten halben Sekunde nichts an, damit ein Doppeltipp keinen Haken setzt. **Schließen** geht immer. Schließt du ihn, während noch gespeichert wird, meldet die App **Abgebrochen** und der bisherige Stand bleibt. Richtungszeichen, die den folgenden Text umdrehen würden, entfernt die App beim Speichern aus dem Namen.

Beim Entschlüsseln steht über dem Inhalt, woher das Paket kommt:

| Anzeige | Bedeutung |
| --- | --- |
| Unterschrift gültig. Absender ist dein Kontakt „…“ | Der Fingerabdruck dieses Kontakts wurde verglichen. Der Name stammt aus deiner Liste. |
| Unterschrift gültig, Schlüssel unbekannt | Der Inhalt ist unverändert. Wem der Schlüssel gehört, klärt erst der Vergleich des angezeigten Fingerabdrucks. |
| Unterschrift gültig, Schlüssel nicht geprüft | Ein anderes Fenster hat den Tresor geändert, der Kontakt kann dort gelöscht sein. Tresor sperren, entsperren und das Paket noch einmal öffnen. |
| Ohne Unterschrift | Das Paket weist keinen Absender nach. Das gilt auch für alle älteren Pakete. |
| Unterschrift ungültig | Das Paket wurde verändert, war für jemand anderen bestimmt oder die Unterschrift fehlt teilweise. Es wird abgewiesen. |

Alte öffentliche Schlüssel ohne Unterschriftsteil bleiben als Empfänger und als Kontakt gültig. Ältere Fassungen der App lesen unterschriebene Pakete weiterhin, zeigen die Unterschrift aber nicht an. Wechselst du das Empfängerpaar oder den Unterschriftsschlüssel, ändert sich der Fingerabdruck und Kontakte müssen erneut vergleichen. Erzeugst du in einer älteren Fassung ein neues Schlüsselpaar, gehen Unterschriftsschlüssel und Kontakte verloren. Vorher eine Sicherung anlegen.

Meldet die App beim Ändern von Schlüsseln oder Kontakten **Nicht gespeichert**, gilt weiter der bisherige Stand. Die Änderung steckt dann nur in der Konfliktkopie. Ersetzt du den ganzen Tresor durch eine Sicherung, wird ein gerade angezeigtes Paket geschlossen.

Ein neuer Schlüssel gilt erst, wenn er gespeichert ist. Bis dahin reagieren die Knöpfe unter **Teilen und sichern** nur mit dem Hinweis, kurz zu warten.

Prüfe die Herkunft vor dem Zusammenführen. Im Tresor steht danach nicht mehr, aus welchem Paket ein Eintrag stammt. Titel und alle übrigen Angaben hat der Absender geschrieben, auch wenn ein Titel wie eine Meldung der App klingt. Deshalb stehen Titel, Benutzername, URL, Passwort und Notizen im Tresor beschriftet in einem Rahmen, die Titel auch unter **Einträge prüfen**, ebenso die Namen der Kontakte. Kennt die App eine Kategorie nicht, zeigt sie **Andere Kategorie**.

Die Unterschrift belegt den verwendeten Schlüssel, nicht die Person. Sie ist keine qualifizierte elektronische Signatur. Der Zeitpunkt stammt von der Uhr des Absenders. Hat jemand Zugriff auf den entsperrten Tresor, kann er in deinem Namen unterschreiben.

## Browser testen

Wähle oben **Browser testen**. Der Test verwendet neue Testschlüssel und prüft Verschlüsselung, Schlüsselerzeugung und die Rechenfunktion für Einmalcodes. Er öffnet keinen Tresor und verändert die Zwischenablage nicht. Den gesonderten PQC-Selbsttest findest du unter **Teilen und sichern**.

**Bestanden** bedeutet, dass ein kurzer Funktionstest gelungen ist. **Erkannt** bedeutet, dass der Browser die Funktion meldet. Bei Einschränkungen findest du neben dem Ergebnis einen Hinweis. Nach einer Änderung der Einstellungen kannst du **Erneut testen** wählen. Die Speicherprobe nutzt eine eigene temporäre Datenbank.

Mit Node.js und Playwright lässt sich der Dialog in Chromium und WebKit über `node tests/browser-check.cjs` prüfen.

## Lokal öffnen

Die Datei `index.html` herunterladen und direkt in einem aktuellen Browser öffnen. Für den Start wird kein Server benötigt. Die Browserdaten hängen vom Profil und vom Speicherort ab. Dateistart und Website können getrennte Bestände haben. Vor einem Browserwechsel wichtige Daten separat sichern.

Für die Demo gilt das öffentlich bekannte Passwort `demo2026`. Nur für Testdaten verwenden. TOTP mit HMAC-SHA-1 ist anhand des [RFC 6238](https://www.rfc-editor.org/rfc/rfc6238.html) geprüft. Die Prüfungen verwenden ausgewählte [NIST-Vektoren](https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files) für die eingebettete [Noble-Bibliothek](https://github.com/paulmillr/noble-post-quantum). Die Ergebnisse sind kein Sicherheitsaudit.

WebMCP ist deaktiviert.

## Prüfung und Lizenz

Siehe [lokale Tests](docs/TESTS.md) und [Lizenz](LICENSE).

## Nach einem Tab-Absturz

Öffne dieselbe Seite im selben Browserprofil. Bei einer lokalen HTML-Datei verwende den bisherigen Speicherort. Der Tresor startet gesperrt. Entsperre ihn mit dem Masterpasswort und prüfe den letzten gespeicherten Eintrag. Der Browser bewahrt die verschlüsselten Daten auf. Das Masterpasswort und der entsperrte Zustand werden nicht abgelegt. Eine Bearbeitung, die du noch nicht gespeichert hast, ist verloren. Warte vor dem Schließen auf den erfolgreichen Speichervorgang und behalte eine aktuelle verschlüsselte Sicherungsdatei.

## Quellen und Lizenzen

Über **Quellen & Lizenzen** findest du die Lizenztexte auch in der heruntergeladenen HTML-Datei. Das [Quellenverzeichnis](docs/QUELLEN.md) trennt eingebettete Bestandteile, Referenzen, Dienste und Prüfwerkzeuge. Die [Testanleitung](docs/TESTS.md) erklärt die Prüfungen zur Wiederherstellung und zur Offline-Ansicht.
