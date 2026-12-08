# Release A – Vorlage für App-Datenschutz und Datensicherheit

Arbeitsunterlage für Apple App Privacy, Google Play Data Safety und die Rechtsprüfung. Vor Einreichung mit dem tatsächlichen Build, den aktiven Diensten und den Verträgen abgleichen. Die Tabelle erfasst den Kern-Umfang. Anbieter und Aufbewahrungspraxis sind zu bestätigen. E3 entscheidet, wann der Zahlungsweg aktiviert wird.

| Datenart und Erhebung | Zweck | Empfänger beziehungsweise Anbieter | Aufbewahrung laut Entwurf |
| --- | --- | --- | --- |
| Gast-Einstellungen, Antworten, Lauf, Lernstand, lokale Termine in SQLite/OPFS | Auf dem Gerät üben, Wiederaufnahme und lokale Erinnerungen | Gerät, Browserprofil | Bis zur lokalen Löschung oder Entfernung der App-Daten |
| E-Mail, interne Kennung, Auth- und Widerrufsdaten | Anmeldung, Auth- und Löschvorgänge | Supabase Auth, gewählter Apple-/Google-IdP, SMTP-Dienst für Code-Mail | Konto bis Löschung. Provider-Protokolle und Löschfristen vertraglich bestätigen |
| Antworten, Aufgabenbezug, Zeitpunkt, Lernfortschritt und FSRS-Zustände beim Konto | Synchronisieren, Fortschritt, Wiederholungen und gezieltes Üben | Supabase EU-Projekt | Rohantworten bis zwölf Monate mit aktivem Retention-Ablauf. Reduzierte Lernnachweise bis Kontolöschung |
| Profilpräferenzen, XP, Tagesziel, Serie | Einstellungen und Fortschritt über Geräte verfügbar machen | Supabase EU-Projekt beim Konto | Bis Kontolöschung bzw. Ersetzung der Einstellung. Backup-Zeitfenster bestätigen |
| Meldung mit Aufgabenreferenz und gewähltem Freitext | Inhalte korrigieren, Rückfragen und Support | Supabase beim Konto, Support-Postfach bei E-Mail | In der Lösch- und Supportprüfung festlegen, Freitext minimieren |
| Optionale technische Lernereignisse und Einwilligung | Produkt- und Lernablauf intern auswerten | Supabase EU-Projekt | Bei synchronisiertem Widerruf oder Kontolöschung entfällt die Kohorte. Maximal zwölf Monate im vorgesehenen Retention-Ablauf |
| Kauf-/Kündigungsdaten, Produkt, Vertrags- und Entitlementstatus bei aktiviertem Checkout | Premium, Wiederherstellung, Vertragserfüllung und Kündigung | RevenueCat, Apple bzw. Google oder Web-Zahlungsanbieter, Supabase | Anbieter- und gesetzliche Fristen durch Rechtsprüfung klären. Kontolöschung und Kündigung getrennt behandeln |
| IP-/Aufrufdaten im Hosting und gegebenenfalls native technische Absturzdaten | Erreichbarkeit, Fehlerdiagnose und Schutz | Anbieter nach E2 | Vertrag, Filter und Fristen vor Aktivierung beschließen |

Apple und Google getrennt beantworten, ob eine Datenart vom Gerät übertragen wird, mit dem Konto verbunden ist, einem Dritten zur eigenen Nutzung überlassen wird und ob sie für optionale Funktionen abschaltbar ist. Abhängigkeiten und eingebundene SDKs im tatsächlichen Build mit der Tabelle abgleichen. Der Kern hat lokale Erinnerungen. Der aufrufbare Funktionsumfang und die native Konfiguration stehen in R1. [Verarbeitungsverzeichnis](../legal/verarbeitungsverzeichnis.md) · [Löschkonzept](../legal/loeschkonzept.md)
