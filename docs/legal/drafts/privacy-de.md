# Datenschutzerklärung – Arbeitsentwurf, nicht veröffentlichen

Verantwortlicher und Datenschutzkontakt: **[Betreiber, Anschrift, Kontakt]**. Fassung/Abnahme: **[Datum, Belegreferenz]**.

Harmonia dient privatem Musiktheorielernen. Du kannst als Gast mit lokalem Fortschritt beginnen. Bei einer E-Mail-Anmeldung speichern wir dein Konto und die für seine Funktionen erforderlichen Angaben. Sprache, Lernziel, Erfahrung, Altersbestätigung, Antworten, Hinweise, Lernfortschritt und Zeit-/Zeitzonenangaben dienen Übungen, Einstufung, Lernpfad, Serie und Tagesziel. Eine deterministische Musiktheorie-Engine bewertet Aufgaben.

In dieser Fassung stehen Lerninhalte der Stufen 1–2 im Mittelpunkt. Gastdaten bleiben grundsätzlich auf deinem Gerät; es gibt auch eine ausdrücklich temporäre Sitzung. Konto-Lernbelege und notwendige Einstellungen werden mit unserem Backend verarbeitet. Infrastruktur-/Sicherheitsprotokolle können auch bei öffentlichen Funktions-/Policyabrufen entstehen. **[Tatsächliche Empfänger, Standorte, Protokollfristen, Rechtsgrundlagen und Endgerätezugriffsregeln aus dem geprüften Verzeichnis einsetzen.]**

Bei aktiviertem Checkout verwenden Abos Konto-ID, Store, Produkt und Berechtigung sowie notwendige Statusangaben. Zahlungsabwicklung erfolgt beim tatsächlich gebundenen Store/Webanbieter; vollständige Zahlungsinformationen werden dort verarbeitet. **[RevenueCat-/Store-/Stripe-Rollen, Kontakte und Vertragsfristen verifizieren.]** Die Kontolöschung beendet keine laufenden Abos; ein eigener Web-Kündigungsweg ist vorgesehen.

Lokale Erinnerungen sind optional und verwenden die Erlaubnis des Betriebssystems. Hinweise werden auf dem Gerät geplant. Du kannst sie in der App und in den Geräteeinstellungen ändern. Optionale Nutzungsstatistik, Kontoverarbeitung und lokale Erinnerungen haben getrennte Zwecke.

Einzelantworten und detaillierte Lernnachweise werden zwölf Monate aufbewahrt – im Backend ab Eingang, lokal ab Abschluss. Danach bleiben knappe bestätigte Fortschritte, notwendige Wiederholungsbelege und Lernstatistiken. Der technische Entwurf sieht für Inhaltsmeldungen zwölf Monate vor. Externe Provider, Sicherungen und notwendige Vertragsnachweise können abweichende, noch zu prüfende Fristen haben. **[Abgenommenes Löschkonzept einschließlich Ausnahmen/Backups ergänzen.]**

Unter „Datenschutz und Daten“ kannst du eigene Konto-/Gerätedaten exportieren und dein Konto nach Identitätsbestätigung löschen. Du kannst optionale Entscheidungen ändern. Anbieter-Löschaufträge können gesondert in Bearbeitung sein; der Beleg macht das sichtbar. Kündigungserklärungen und gesetzlich notwendige Unterlagen haben einen eigenen Zweck. Du verwaltest selbst exportierte Kopien.

**[Betroffenenrechte auf Auskunft, Berichtigung, Löschung, Einschränkung, Übertragbarkeit, Widerspruch und Widerruf entsprechend tatsächlich geltendem Recht und Rechtsgrundlage ausformulieren; Beschwerderecht und konkret zuständige Behörde/Kontakt einsetzen.]**

Dieser Text muss mit echten Verträgen, Produktbetrieb und Datenschutzfachprüfung abgeglichen werden. Er ist kein freigegebener Rechtstext.

## Ergänzender Arbeitsentwurf P2.22: freiwillige Nutzungsstatistik (noch aus)

Nach gesonderter rechtlicher Freigabe können angemeldete Lernende freiwillig der Auswertung von App-Nutzungstagen, Onboarding, Lektionsstarts/-abschlüssen, Paywall-Aufrufen, bestätigten Erstkäufen bei aktivem Checkout zustimmen. Verarbeitet werden die interne Kontozuordnung, Einwilligungsbeginn, Ereigniszeit, Sprache/Plattform und begrenzte fachliche IDs bzw. Status-/Kostenangaben. Antworten, E-Mails und Werbe-IDs werden dafür nicht übernommen. Speicher ist das bestehende Supabase-System; kein zusätzlicher Analytics-Dienst. Betreiberberichte enthalten nur Aggregate. Gäste werden nicht erfasst.

Die Zweckversion lautet `analytics-supabase-v1`. Ohne Zustimmung kann gleichwertig gelernt werden. Ein Widerruf unter Datenschutz stoppt die Erfassung lokal sofort; nach Synchronisation werden die bisherige eigene Kohorte und alle zugehörigen Analytics-Ereignisse gelöscht. Re-Opt-in beginnt eine neue Beobachtung ohne historische Übernahme. Kontolöschung entfernt diese Daten ebenfalls. Die Beobachtung endet spätestens zwölf Monate nach Einwilligungsbeginn; für die tatsächliche Löschung ist der vorzubereitende Retentionsbetrieb erforderlich. Ausgeleitete Betreiberberichte müssen ersetzt/gelöscht werden. Rechtsgrundlage, Empfänger-/Übermittlungsangaben und Frist bedürfen der juristischen Abnahme vor Aktivierung.
