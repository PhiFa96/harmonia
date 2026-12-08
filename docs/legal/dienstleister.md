# Dienstleister- und AVV-Abnahme

Alle Einträge sind **offen**, solange kein tatsächlicher Vertrag/Konfigurationsnachweis vorliegt. Kein Vertragsabschluss durch Code, Download oder das Hinzufügen eines SDK.

| Anbieter | Tatsächlicher / vorbereiteter Einsatz | Prüfpunkte / Beleg |
|---|---|---|
| Supabase | Auth, Postgres, Edge Functions; Remote-Projekt ungebunden | Vertragspartner, Auftragsverarbeitung, Unterauftragsverarbeiter, EU-Projekt/Standorte, Drittlandzugriff, Protokolle/Backups/Löschlauf, TOM, Supportrollen; [Legal](https://supabase.com/legal) |
| Anthropic | Außerhalb von kern-v1. Für einen späteren Tutor-Release prüfen | API-/DPA-Tarif, Kundeninhalte, Trainings-/Retentionzusagen **nicht ungeprüft behaupten**, Unterauftragsverarbeiter, Region/Zugriff, Übermittlungsinstrument, Löschverfahren; [Legal](https://www.anthropic.com/legal) |
| RevenueCat | Konto-ID, native/Web-Billing, Webhooks; echte Anbieterprojekte/Käufe offen | DPA/Rolle, Regionen, SDK-/Geräte-/Diagnosedaten, Restore-Verknüpfung, Customer-Erasure, Abofristen, Portal/Web-Kündigung; [Privacy](https://www.revenuecat.com/privacy/) |
| Apple / Google | Native Stores, Abos; Geräte-/Storeabnahme offen | Rollen als eigene Verantwortliche, Store-Zahlungs-/Familien-/Datenschutzregeln, App-Angaben und Kündigung |
| Stripe / Webbilling | Über RevenueCat vorbereitet | Merchant-/Controller-/Processor-Rollen, Zahlungsdaten im Checkout, Preis/Steuer/Widerruf, Vertragsnachweise und Fristen |
| Expo | EAS und lokale Erinnerungen im Kern. Server-Push erst in einem späteren Umfang | Push-Tokens, Regions-/Retentionangaben, Verarbeitung/Rolle, Unterauftragsverarbeiter, DPA, Log-/Empfänger-Texte; keine EAS-/Push-Bindung als erledigt markieren |
| Statistik / Marketing / Werbung / Sentry | Interne Nutzungsstatistik separat prüfen. Anbieter für Absturzüberwachung nach E2 | Später neuer Zweck, Vertrag, Datenkarte, Einwilligung und Store-Aktualisierung; keine vorweggenommenen Vereinbarungen |

| Web-Hosting | Anbieter offen (E2) | Protokolle, Region, Auftrag, COOP/COEP, Löschfristen, mögliche Transfers |
| SMTP für E-Mail-Codes | Anbieter offen (E2) | Absenderdomain, Auftragsverarbeitung, Zustellmetadaten, Rückläufer und Löschfrist |

Je aktivem Anbieter dokumentieren: juristischer Vertragspartner, unterschriebene/akzeptierte Fassung und Datum, Leistungsrolle, Standort-/Unterauftragnehmerliste, Lösch-/Incidentkontakt, erforderliche Drittlandgrundlage und gegebenenfalls ergänzende Schutzmaßnahmen. DPF-/SCC-Status an konkretem Vertragspartner prüfen; US-Anbieter nicht pauschal als zertifiziert betrachten. Ein Link zu einem allgemeinen DPA ist noch kein Beleg des tatsächlichen Vertrags. Private Unterlagen bleiben außerhalb des öffentlichen Repos; Manifestreferenzen müssen nachvollziehbar auf diese Nachweise zeigen.
