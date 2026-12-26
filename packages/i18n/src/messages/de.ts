import levelFiveExercise from './level-five-exercise.json' with { type: 'json' };
import choirExercise from './choir-exercise.json' with { type: 'json' };
import partWritingExercise from './part-writing-exercise.json' with { type: 'json' };
import { contentMessages } from '@harmonia/i18n/content-messages';
import levelThreeExercise from './level-three-exercise.json' with { type: 'json' };
import levelFourExercise from './level-four-exercise.json' with { type: 'json' };
// Texte der Oberfläche auf Deutsch. Diese Datei gibt die Schlüssel vor; en-US muss dieselben haben.
// Fachbegriffe kommen aus dem Glossar: $t(glossary:…).

export const de = {
  historyJourney: {
    title: 'Zeitreise durch die Musikgeschichte',
    entry: 'Vier Stationen mit Quellen, Klangmodellen und Fragen. Interner Entwurf.',
    intro:
      'Vier Stationen mit Quellen, eigenen Klangmodellen und Fragen. Dies ist eine interne Vorschau.',
    draft: 'Inhaltlicher Entwurf: noch nicht fachlich freigegeben.',
    fictional:
      'Redaktionelles Rollenspiel: Diese Person und ihre Aussagen sind erfunden. Der Dialog ist fest geschrieben.',
    years: 'etwa {{from}}\u2060–\u2060{{to}}',
    meet: 'Du triffst: {{name}}',
    visited: 'besucht',
    visitedCount: '{{visited}} von {{total}} Stationen besucht',
    start: 'Reise beginnen',
    nextStation: 'Nächste Station',
    restart: 'Von vorn beginnen',
    progress: 'Fortschritt in dieser Station',
    step: 'Schritt {{current}} von {{total}}',
    oldNotation: 'In der Schreibweise der Zeit',
    newNotation: 'In heutiger Schreibweise',
    source: 'Quellenabschnitt lesen',
    sourceError: 'Der Quellenabschnitt ist momentan nicht verfügbar.',
    scene: 'Szene',
    interview: 'Fiktives Interview',
    interviewChoose:
      'Stelle der erfundenen Rolle mindestens eine Frage. Weitere Fragen sind freiwillig.',
    interviewProgress: '{{asked}} von {{total}} Fragen gestellt',
    knowledge: 'Wissensfrage',
    listening: 'Hörfrage',
    play: 'Klangmodell abspielen',
    stop: 'Wiedergabe stoppen',
    audioError: 'Das Klangmodell konnte nicht abgespielt werden.',
    skipListening: 'Gerade nicht hören – Frage überspringen',
    correct: 'Richtig.',
    incorrect: 'Noch nicht richtig.',
    hint: 'Hinweis {{level}} von {{total}}',
    moreHint: 'Weiteren Hinweis anzeigen',
    showSolution: 'Auflösung ansehen',
    revealedTitle: 'Auflösung angesehen',
    revealed: 'Richtige Antwort: {{answer}}.',
    nextRevealed: 'Mit Auflösung weiter',
    next: 'Weiter',
    back: 'Zurück',
    finish: 'Zur Übersicht',
    completeTitle: 'Station beendet',
    complete: 'Diese Vorschau speichert keinen Lernfortschritt und vergibt keine XP.',
    unavailable: 'Für die öffentliche Version sind noch keine Zeitreise-Stationen freigegeben.',
  },
  voice: {
    privacy:
      'Das Mikrofon verarbeitet den Ton auf deinem Gerät. Die übernommenen Tonhöhen werden als Übungsantwort gespeichert; es wird keine Audioaufnahme gespeichert oder hochgeladen. Beim Verlassen oder im Hintergrund stoppt das Mikrofon.',
    helpTone: 'Hilfeton spielen (zählt als Hinweis)',
    detected: 'Erkannt: {{note}}',
    waiting: 'Warte auf einen gehaltenen Ton …',
    capture: 'Diesen Ton übernehmen',
    progress: '{{count}} von {{total}} Tönen übernommen',
    retry: 'Töne neu aufnehmen',
    skip: 'Diese Mikrofonaufgabe überspringen',
  },
  pieces: {
    title: 'Echte Stücke hören',
    entry:
      'Lies bekannte Melodien mit, während sie erklingen, und höre gezielt auf einzelne Stellen.',
    intro: 'Während ein Stück klingt, zeigt eine Markierung in den Noten, wo du gerade bist.',
    draft: 'Inhaltlicher Entwurf: noch nicht freigegeben.',
    unavailable: 'Zurzeit sind keine Stücke verfügbar.',
    by: '{{composer}}, {{year}}',
    score: 'Noten: {{title}}',
    play: 'Stück anhören',
    tempo: '$t(glossary:tempo)',
    tempo_full: 'Original',
    tempo_medium: 'Etwas langsamer (75 %)',
    tempo_slow: 'Langsam (50 %)',
    parts: 'Zu hören',
    part_all: 'Alles zusammen',
    part_melody: 'Melodie',
    part_rightHand: 'Rechte Hand',
    part_leftHand: 'Linke Hand',
    part_soprano: 'Sopran',
    part_alto: 'Alt',
    part_tenor: 'Tenor',
    part_bass: 'Bass',
    listenFor: 'Darauf kannst du hören',
    playSpot: 'Stelle {{number}} anhören',
    back: 'Zur Übersicht',
    source: 'Gemeinfreies Werk in eigener Notenfassung.',
  },
  tuner: {
    title: 'Stimmgerät',
    entry: 'Prüfe die Tonhöhe beim Singen oder Spielen.',
    intro: 'Spiele oder singe einen einzelnen, gehaltenen Ton in einer ruhigen Umgebung.',
    idleTitle: 'Sing oder spiel einen Ton',
    centerHint: 'Steht die gelbe Note in der Mitte, stimmt der Ton.',
    sameAs: 'klingt wie {{note}}',
    keyboard: 'Auf der $t(glossary:keyboard_one)',
    dockNote: 'Der Ton wird nur auf deinem Gerät ausgewertet.',
    centsInfo:
      '100 Cent sind ein $t(glossary:semitone_one). Bis zu 5 Cent Abweichung gelten hier als gestimmt.',
    privacy:
      'Das Mikrofon startet erst auf Knopfdruck. Audio wird nur auf deinem Gerät verarbeitet, weder gespeichert noch hochgeladen. Beim Verlassen oder im Hintergrund stoppt es.',
    reference: 'Kammerton A: {{hz}} Hz',
    referenceText: 'Danach misst das Stimmgerät. Ändern kannst du ihn im Profil.',
    referencePlay: 'Kammerton anhören',
    start: 'Mikrofon starten',
    stop: 'Mikrofon stoppen',
    requesting: 'Mikrofonzugriff wird angefragt …',
    permission:
      'Mikrofonzugriff verweigert. Erlaube den Zugriff in den Geräteeinstellungen und versuche es erneut.',
    interrupted: 'Die Mikrofonverbindung wurde unterbrochen. Starte sie erneut.',
    unavailable: 'Das Mikrofon ist zurzeit nicht verfügbar. Prüfe Gerät und Browserberechtigungen.',
    silent: 'Warte auf einen Ton …',
    unstable: 'Halte einen einzelnen Ton etwas länger.',
    frequency: '{{hz}} Hz',
    cents: '{{cents}} Cent',
    direction_low: 'Zu tief',
    direction_center: 'Gestimmt',
    direction_high: 'Zu hoch',
    scale: 'Abweichung vom gestimmten Ton',
  },
  friends: {
    error_rate: 'Zu viele Anfragen. Versuche es später erneut.',
    revoked: 'Einladung zurückgezogen.',
    confirmRevoke: 'Diese Einladung zurückziehen?',
    revoke: 'Einladung zurückziehen',
    title: 'Freunde',
    entry: 'Lerne mit eingeladenen Freunden und erreicht gemeinsam ein Wochenziel.',
    guest: 'Für Freundschaften brauchst du ein Konto und eine Internetverbindung.',
    guestTitle: 'Lernt zweistimmig',
    aloneTitle: 'Dir fehlt noch die zweite Stimme',
    aloneText:
      'Lade jemanden zum Mitlernen ein. Danach könnt ihr jede Woche gemeinsam 300 XP sammeln.',
    inviteWait: 'Deine Einladung ist bereit. Sobald sie jemand annimmt, steht die Person hier.',
    invited: 'Du wurdest eingeladen',
    accepted: 'Ihr seid jetzt befreundet.',
    ruleInvite:
      'Freunde kommen nur über einen Einladungslink oder Code dazu. Eine Suche nach Namen oder Kontakten gibt es nicht.',
    ruleVisible:
      'Freunde sehen keinen Namen, sondern dein $t(glossary:motif), deine Lernserie und deine Liga.',
    ruleXp: 'Für die Wochenquest zählen nur neue bestätigte XP ab ihrem Start.',
    ruleWeek:
      'Eine Questwoche geht von Montag bis Sonntag in UTC. Pro Woche ist eine Quest möglich.',
    loading: 'Freunde werden geladen …',
    refresh: 'Freunde aktualisieren',
    error_auth: 'Bitte melde dich erneut an.',
    error_missing: 'Diese Einladung oder Freundschaft ist nicht mehr verfügbar.',
    error_retry: 'Gleichzeitige Änderung. Versuche es erneut.',
    error_limit: 'Eine Freundesliste ist voll (höchstens 50 Freunde).',
    error_quest_active: 'Eine Person hat bereits eine Quest für diese Woche.',
    error_unavailable: 'Der bestätigte Freundesstand konnte nicht geladen werden.',
    inviteTitle: 'Einladung',
    createInvite: 'Einladungslink erstellen',
    inviteText: 'Der Link gilt sieben Tage und für eine Person.',
    inviteExpiry: 'Gültig bis {{date}}',
    share: 'Link teilen oder kopieren',
    shareMessage: 'Harmonia-Freundschaft: {{link}}\nEinladungscode: {{code}}',
    code: 'Einladungscode oder Link',
    accept: 'Einladung annehmen',
    listTitle: 'Deine Freunde',
    friend: 'Freund {{count}}',
    motif: '$t(glossary:motif_cap) {{notes}}',
    ownMotif: 'Dein $t(glossary:motif): {{notes}}. Daran erkennen dich deine Freunde.',
    stats_one: 'Lernserie: {{count}} Tag · Liga {{league}}',
    stats_other: 'Lernserie: {{count}} Tage · Liga {{league}}',
    startQuest: 'Wochenquest zusammen starten',
    remove: 'Entfernen',
    block: 'Blockieren',
    confirmRemove: 'Diese Freundschaft und eine gemeinsame laufende Quest entfernen?',
    confirmBlock: 'Diese Person blockieren und eine gemeinsame laufende Quest beenden?',
    confirm: 'Bestätigen',
    cancel: 'Abbrechen',
    questTitle: 'Wochenquest',
    questEmpty: 'Sammelt zu zweit 300 neue XP, bevor die Woche endet.',
    questChoose: 'Person auswählen',
    questOnce: 'Pro Woche geht eine Quest. Sie beginnt sofort mit der Person, die du auswählst.',
    questUsed:
      'Deine Wochenquest wurde bereits begonnen oder beendet. Die nächste ist ab Montag (UTC) möglich.',
    questPartner: 'Mit Freund {{number}}',
    questTogether: 'Zusammen {{sum}} von {{target}} XP',
    questProgress: 'Du: {{own}} XP · Freund: {{friend}} XP',
    questEnds: 'Läuft bis {{date}}.',
    questCompleted: 'Ziel erreicht!',
    questBadge: 'Ihr habt beide ein Quest-Abzeichen erhalten.',
    badges: 'Quest-Abzeichen: {{count}}',
    blockedTitle: 'Blockierte Personen',
    blocked: 'Blockierte Person {{count}}',
    unblock: 'Blockierung aufheben',
    removeFriend: 'Freund {{count}} entfernen',
    blockFriend: 'Freund {{count}} blockieren',
    startQuestWith: 'Wochenquest zusammen starten mit Freund {{count}}',
    unblockPerson: 'Blockierung aufheben für blockierte Person {{count}}',
    shared: 'Einladung wurde geteilt oder kopiert.',
    shareFailed: 'Teilen oder Kopieren hat nicht geklappt.',
  },
  puzzle: {
    shareUnsolved: 'nicht gelöst',
    shareSolved: 'gelöst',
    zone: 'Der Wechsel der Rätselzeitzone ist noch nicht möglich.',
    rate: 'Zu viele Anfragen. Versuche es später erneut.',
    title: 'Tägliches Rätsel',
    entry: 'Jeden Tag eine gemeinsame Aufgabe. Die Schwierigkeit steigt bis Sonntag.',
    stageTitle: 'Ein Rätsel, ein Versuch',
    start: 'Rätsel lösen',
    guest: 'Für deine Rätselserie brauchst du ein Konto und eine Internetverbindung.',
    loading: 'Rätsel wird geladen …',
    error: 'Das Rätsel konnte nicht geladen oder bestätigt werden. Versuche es erneut.',
    newDay: 'Ein neuer Rätseltag hat begonnen. Lade das heutige Rätsel.',
    reload: 'Rätsel neu laden',
    streak_one: 'Rätselserie: {{count}} Tag',
    streak_other: 'Rätselserie: {{count}} Tage',
    reset: 'Neues Rätsel um Mitternacht ({{zone}}).',
    difficulty: 'Schwierigkeitsstufe {{count}}',
    ruleShared: 'Am selben Tag bekommen alle dieselbe Aufgabe.',
    ruleAttempt: 'Du hast einen Versuch und keine Hinweise. Danach siehst du die Erklärung.',
    ruleStreak:
      'Jeder gelöste Tag verlängert deine Rätselserie. Ein ungelöster oder ausgelassener Tag beendet sie.',
    ruleXp: 'Das Rätsel gibt keine XP und schaltet keine Lektionen frei.',
    unavailable: 'Für diesen Tag ist noch kein freigegebenes Rätsel verfügbar.',
    oneAttempt: 'Ein Versuch für das heutige Rätsel',
    correct: 'Richtig gelöst!',
    incorrect: 'Heute leider nicht gelöst.',
    tomorrow: 'Morgen wartet das nächste Rätsel.',
    share: 'Ergebnis teilen oder kopieren',
    shared: 'Ergebnis wurde geteilt oder kopiert.',
    shareText: 'Harmonia-Rätsel {{day}} {{symbol}} · {{status}} · Serie: {{streak}}',
  },
  duel: {
    title: 'Duelle',
    entry:
      'Spiele drei Minuten gegen eine andere Person oder einen echten aufgezeichneten Rush-Lauf.',
    guest: 'Für Duelle brauchst du ein Konto und eine Internetverbindung.',
    stageTitle: 'Wer schafft mehr?',
    stageText:
      'Ihr bekommt dieselben Aufgaben und habt drei Minuten Zeit. Eine richtige Antwort gibt 10 bis 50 Punkte.',
    error: 'Der bestätigte Duellstand konnte nicht geladen werden. Versuche es erneut.',
    reload: 'Stand neu laden',
    you: 'Du',
    rival: 'Gegenüber',
    ghost: 'Ghost',
    kind_live: 'Live-Duell',
    kind_friend: 'Einladungsduell',
    kind_ghost: 'Ghost-Duell',
    ghostDisclosure:
      'Dein Gegenüber ist die Aufzeichnung eines echten Rush-Laufs, niemand spielt live.',
    friendDisclosure: 'Dieses Duell wurde per Einladungslink gestartet.',
    unrated: 'Dieses Duell zählt nicht für das Rating.',
    time: 'Verbleibende Zeit: {{time}}',
    startIn_one: 'Start in {{count}} Sekunde',
    startIn_other: 'Start in {{count}} Sekunden',
    starting: 'Beide Seiten starten gleichzeitig.',
    scores: 'Du: {{own}} Punkte · Gegenüber: {{rival}} Punkte',
    mistakes: 'Fehler: {{mistakes}} von {{limit}}',
    outTitle: 'Drei Fehler. Deine Punkte stehen fest.',
    outText:
      'Das Duell läuft weiter, bis die drei Minuten um sind. Du kannst die Seite verlassen, das Ergebnis steht danach hier.',
    lastResult: 'Dein letztes Duell',
    outcome_win: 'Gewonnen',
    outcome_loss: 'Verloren',
    outcome_draw: 'Unentschieden',
    rating: 'Duell-Rating: {{before}} → {{after}}',
    ruleTime:
      'Ein Duell dauert drei Minuten. Die Aufgaben werden schwieriger, und Hinweise sind ausgeschaltet.',
    ruleMistakes: 'Nach drei Fehlern kannst du nicht mehr antworten. Deine Punkte bleiben.',
    rulePairing:
      'Live-Duelle finden ein Gegenüber mit ähnlichem Duell-Rating. Meldet sich niemand, kann ein echter aufgezeichneter Lauf einspringen, der Ghost.',
    ruleUnrated:
      'Einladungsduelle und Ghost-Duelle zählen nicht für das Rating und geben keine XP.',
    running: 'Die Zeit läuft auch bei Verbindungsabbruch weiter. Nur bestätigte Antworten zählen.',
    reward:
      'Live-Duelle geben 10 XP bei Sieg und 3 XP bei Niederlage oder Unentschieden, höchstens 50 XP pro UTC-Tag.',
    find: 'Live-Duell suchen',
    searching: 'Gegner wird gesucht …',
    ghostWait:
      'Nach etwa zehn Sekunden kann ein echter aufgezeichneter Lauf einspringen. Ohne passende Aufzeichnung läuft die Suche weiter.',
    cancel: 'Suche beenden',
    friendTitle: 'Mit Freunden spielen',
    friendText: 'Schick einer Person einen Einladungslink. Er gilt zehn Minuten.',
    invite: 'Einladungslink erstellen',
    invited: 'Du bist zum Duell eingeladen',
    inviteReady: 'Einladung bereit',
    inviteWait: 'Sobald jemand deinen Link öffnet und annimmt, beginnt das Duell.',
    inviteMissing:
      'Diese Einladung ist abgelaufen oder ungültig. Lass dir einen neuen Link schicken.',
    inviteTaken: 'Diese Einladung hat schon jemand angenommen.',
    inviteBusy: 'Eine der beiden Seiten spielt oder sucht gerade schon ein Duell.',
    shareMessage: 'Harmonia-Duell: {{link}}\nEinladungscode: {{code}}',
  },
  exam: {
    title: 'Prüfungsmodus',
    entry: 'Simuliere eine Aufnahmeprüfung mit Musiktheorie und Gehörbildung.',
    stageTitle: 'Generalprobe für den Ernstfall',
    stageText: 'Feste Zeit, keine Hinweise, Punkte erst am Ende.',
    chooseTitle: 'Wähle deine Prüfung',
    programTitle: 'Programm',
    areaQuestions_one: '{{count}} Aufgabe',
    areaQuestions_other: '{{count}} Aufgaben',
    auralNeeds: 'Mit Ton, am besten über Kopfhörer',
    rulesTitle: 'Regeln',
    ruleClock:
      'Die Zeit läuft ab dem Start ohne Pause, auch wenn du die App in den Hintergrund legst.',
    ruleAnswers:
      'Es gibt keine Hinweise und keine Lösungen. Eine abgegebene Antwort lässt sich nicht mehr ändern.',
    rulePoints_one:
      'Jede richtige Antwort bringt {{count}} Punkt. Falsche, übersprungene und unbeantwortete Aufgaben zählen null Punkte.',
    rulePoints_other:
      'Jede richtige Antwort bringt {{count}} Punkte. Falsche, übersprungene und unbeantwortete Aufgaben zählen null Punkte.',
    ruleSimulation:
      'Das ist eine eigenständige Übungssimulation mit Aufgaben aus Harmonia. Anforderungen und Bestehensgrenzen einzelner Hochschulen können abweichen.',
    unavailable: 'Der Prüfungsmodus wird mit freigegebenen Lerninhalten verfügbar.',
    template_foundation: 'Grundlagen und Gehör',
    template_advanced: 'Vertiefte Studienvorbereitung',
    templateDetails: '{{count}} Aufgaben · {{minutes}} Minuten · {{points}} Punkte',
    start: 'Prüfung starten',
    remaining: 'Restzeit: {{time}}',
    submitAnswer: 'Antwort abgeben',
    submitEarly: 'Prüfung vorzeitig abgeben',
    confirmSubmit: 'Unbeantwortete Aufgaben erhalten null Punkte. Jetzt abgeben?',
    confirmYes: 'Jetzt abgeben',
    skipAural: 'Hörfragen überspringen',
    confirmSkip: 'Alle Hörfragen dieser Prüfung zählen dann null Punkte.',
    continue: 'Weiter bearbeiten',
    result: 'Prüfungsauswertung',
    end_completed: 'Alle Aufgaben wurden bearbeitet.',
    end_submitted: 'Du hast vorzeitig abgegeben.',
    end_timeout: 'Die Zeit ist abgelaufen.',
    end_skippedAural: 'Die Prüfung ist beendet. Übersprungene Hörfragen zählen null Punkte.',
    unanswered_one: '{{count}} Aufgabe blieb unbeantwortet und zählt null Punkte.',
    unanswered_other: '{{count}} Aufgaben blieben unbeantwortet und zählen null Punkte.',
    resultAnnouncement: 'Prüfung beendet. {{reason}} {{points}} von {{maximum}} Punkten.',
    timeWarning_5: 'Noch fünf Minuten.',
    timeWarning_1: 'Noch eine Minute.',
    leaveTitle: 'Prüfung abbrechen?',
    leaveHint:
      'Die Zeit läuft weiter. Ein abgebrochener Durchgang wird nicht gespeichert und kann nicht fortgesetzt werden.',
    leaveContinue: 'Hier weiter bearbeiten',
    leaveConfirm: 'Prüfung abbrechen und verlassen',
    resultSummary: '{{points}} von {{maximum}} Punkten. {{reason}}',
    correctQuestions_one: '{{correct}} von {{count}} Aufgabe richtig',
    correctQuestions_other: '{{correct}} von {{count}} Aufgaben richtig',
    areasTitle: 'Punkte je Bereich',
    area_theory: 'Musiktheorie',
    area_aural: 'Gehörbildung',
    areaPoints: '{{points}}/{{maximum}} Punkte · {{correct}}/{{count}} richtig',
    recommendations: 'Passende Lektionen',
    noRecommendations: 'Alle Aufgaben waren richtig beantwortet.',
    lockedLesson: 'Im Lernpfad noch gesperrt',
    newExam: 'Weitere Prüfung wählen',
  },
  rush: {
    title: 'Theorie-Rush',
    entry: 'Wie viele Aufgaben schaffst du? Spiele gegen die Zeit oder bis zum dritten Fehler.',
    guest:
      'Melde dich an, um einen geprüften Lauf zu starten und in den Bestenlisten mitzuspielen. Ohne Konto kannst du die freien Übungen nutzen.',
    account: 'Zum Konto',
    mode_three: '3 Minuten',
    mode_five: '5 Minuten',
    mode_survival: 'Überleben',
    scope_day: 'Heute',
    scope_week: 'Diese Woche',
    scope_all: 'Allzeit',
    scope_friends: 'Freunde',
    stageTitle: 'Wie weit kommst du?',
    modeTitle: 'Spielmodus',
    howTitle: 'So läuft es',
    lives: 'Drei Fehler beenden jeden Lauf. Im Überlebensmodus gibt es kein Zeitlimit.',
    levels:
      'Die Aufgaben werden schrittweise schwieriger und können auch Stoff aus späteren Kurseinheiten enthalten. Hinweise sind während des Laufs ausgeschaltet.',
    scoring: 'Eine richtige Antwort gibt je nach Schwierigkeitsstufe 10 bis 50 Punkte.',
    rewards:
      'Ein abgeschlossener Lauf bringt 1 XP pro richtiger Antwort, höchstens 30 XP. Abgebrochene Läufe bringen keine XP. Rush schaltet keine Lektionen frei und vergibt keine Münzen oder Lerntage für die Serie.',
    running:
      'Du brauchst eine Internetverbindung. Die Zeit läuft beim Verlassen der Ansicht und bei Verbindungsabbrüchen weiter. Antworten zählen erst nach der Serverbestätigung.',
    loading: 'Laufdaten werden geladen …',
    source: 'Für Theorie-Rush sind noch keine fachlich freigegebenen Aufgaben verfügbar.',
    limit: 'Dein Tageskontingent ist aufgebraucht.',
    fast: 'Bitte warte kurz und prüfe deine Antwort erneut.',
    error:
      'Die Verbindung ist unterbrochen oder der Lauf wurde auf einem anderen Gerät fortgesetzt. Lade den bestätigten Stand neu.',
    reload: 'Bestätigten Stand laden',
    time: 'Verbleibende Zeit: {{time}}',
    points: '{{score}} Punkte',
    score: '{{score}} Punkte · Fehler: {{mistakes}} von 3',
    question_one: 'Aufgabe {{count}} · Schwierigkeitsstufe {{difficulty}}',
    question_other: 'Aufgabe {{count}} · Schwierigkeitsstufe {{difficulty}}',
    showResult: 'Ergebnis ansehen',
    stop: 'Lauf beenden',
    abandon: 'Lauf abbrechen',
    abandonConfirm:
      'Diesen Lauf abbrechen? Er erscheint dann nicht in der Bestenliste, bringt keine XP und verbraucht weiterhin einen Start aus deinem Tageskontingent.',
    keepPlaying: 'Weiterspielen',
    lastResult: 'Dein letzter Lauf',
    abandoned: 'Lauf abgebrochen',
    resultScore: '{{correct}} richtig · {{mistakes}} Fehler',
    reward: '{{xp}} XP wurden gutgeschrieben.',
    noReward: 'Keine XP und kein Bestenlisteneintrag für diesen Abbruch.',
    allowance: 'Starts heute: {{remaining}} von {{limit}} übrig.',
    reset:
      'Neue Starts gibt es ab {{date}} (Tageswechsel um 00:00 UTC). Jeder gestartete Lauf zählt, auch bei Abbruch.',
    start: 'Lauf starten',
    upgrade: 'Abos ansehen',
    leaderboard: 'Bestenlisten',
    boardRules:
      'Je Spielmodus und Aufgabenbank zählt dein bester bestätigter Lauf. Tag und Woche wechseln um 00:00 UTC, die Woche beginnt montags. Bei Punktgleichheit entscheiden weniger Fehler, dann der frühere Abschluss. Andere Konten erscheinen ohne Namen oder Profilangaben.',
    friendsPending: 'Die Freundesbestenliste ist gerade nicht verfügbar.',
    friendsIntro:
      'Hier zählen dein bester Lauf und die besten Läufe beidseitig bestätigter Freundschaften. Blockierte oder entfernte Verbindungen zählen nicht.',
    empty: 'Für diese Auswahl gibt es noch keine bestätigten Läufe.',
    ownRank: 'Platz {{rank}} · Du · {{score}} Punkte',
    rank: 'Platz {{rank}} · Lernperson · {{score}} Punkte',
    learner: 'Lernperson',
  },
  leagues: {
    globalPushTitle: 'Systemmitteilungen erlauben',
    globalPushBody:
      'Diese Erlaubnis gilt für Lern-Erinnerungen und Liga-Ergebnisse. Die Kategorien wählst du einzeln aus. Beim Ausschalten werden beide abgewählt. Änderungen im Konto brauchen eine Serverbestätigung.',
    globalPushReminders:
      'Diese Erlaubnis gilt für deine Lernerinnerungen. Änderungen im Konto brauchen eine Serverbestätigung.',
    title: 'Ligen',
    intro:
      'Lerne in deinem Tempo und sammle bestätigte XP in einer wöchentlichen Gruppe. Die Liga zeigt deine Aktivität, nicht dein musikalisches Können.',
    guestTitle: 'Gemeinsam lernen',
    guest:
      'Mit einem Konto kommst du bei deinen ersten bestätigten XP der Woche in eine Gruppe. Dein privater Profilname bleibt verborgen.',
    account: 'Anmelden oder Konto erstellen',
    loading: 'Liga wird geladen …',
    error:
      'Die Liga konnte nicht aktualisiert werden. Prüfe deine Verbindung und versuche es erneut.',
    stale:
      'Diese Rangliste stammt vom letzten Abruf. Bis zur nächsten Aktualisierung können sich die Plätze ändern.',
    refresh: 'Liga aktualisieren',
    empty:
      'Noch keine Gruppe in dieser Woche. Sobald neue Lektions-XP auf dem Server bestätigt sind, wirst du eingeteilt.',
    week: 'Woche vom {{start}} bis {{end}}',
    boundary: 'Wochenwechsel: Montag, 00:00 UTC. Bei dir endet diese Woche am {{date}}.',
    xpRule:
      'Es zählen nur XP, die der Server in dieser Woche bestätigt. Offline erspielte XP zählen in der Woche ihrer Übertragung. Frühere XP werden nicht nachgetragen.',
    learn: 'Weiterlernen',
    table: 'Rangliste',
    place: 'Platz {{rank}} von {{size}} mit {{xp}} XP in dieser Woche.',
    points: '{{xp}} XP',
    you: 'Du',
    alias: 'Lernperson {{number}}',
    row: 'Platz {{rank}} · {{name}} · {{xp}} XP',
    zone_promoted: 'Voraussichtlicher Aufstieg',
    zone_relegated: 'Voraussichtlicher Abstieg',
    zone_stayed: 'Voraussichtlicher Ligaerhalt',
    forecast: 'Die Plätze sind vorläufig. Das Ergebnis steht erst nach dem Wochenwechsel fest.',
    howTitle: 'So funktionieren die Ligen',
    rules:
      'Bei voller Gruppe steigen die besten {{count}} auf und die letzten {{count}} ab. In kleinen Gruppen betrifft das höchstens die Hälfte je Richtung. Bei gleicher XP-Zahl zählt die frühere Aufnahme in die Gruppe. In pp ist kein Abstieg, in fff kein Aufstieg möglich.',
    privacy:
      'Andere sehen nur deine Kennung innerhalb dieser Gruppe und deine Wochen-XP. Die Kennung gilt nur für diese Gruppe. Es werden keine Namen, E-Mail-Adressen oder Kontokennungen angezeigt.',
    resultTitle: 'Dein Wochenresultat',
    result: 'Woche ab {{date}}: Platz {{rank}} mit {{xp}} XP.',
    result_promoted: 'Aufgestiegen in die Liga {{level}}.',
    result_relegated: 'Nächste Woche lernst du in der Liga {{level}}.',
    result_stayed: 'Du bleibst in der Liga {{level}}.',
    ack: 'Als gelesen markieren',
    actionError: 'Die Änderung konnte nicht gespeichert werden. Versuche es erneut.',
    levelsTitle: 'Die sieben Ligen',
    yours: 'Deine Liga',
    levelsBody:
      'Die Namen stammen von musikalischen Dynamikangaben. Sie bezeichnen hier die Liga, nicht die Lautstärke beim Üben.',
    pushTitle: 'Liga-Ergebnisse als Mitteilung',
    pushBody:
      'Auf Wunsch erhältst du eine Mitteilung zum Wochenresultat. Lern-Erinnerungen lassen sich getrennt einstellen. Insgesamt höchstens ein Zustellversuch pro Tag, zur gewählten Erinnerungszeit und außerhalb der Ruhezeit von 21 bis 8 Uhr.',
    pushWeb:
      'Im Web erscheinen Ergebnisse hier in der App. Systemmitteilungen sind für die iOS- und Android-App vorgesehen.',
    pushUnavailable:
      'Systemmitteilungen benötigen einen dauerhaften Speicher und ein eingerichtetes Mobilgerät. Dein Ergebnis bleibt hier verfügbar.',
    pushPermission:
      'Mitteilungen sind in den Systemeinstellungen gesperrt. Erlaube sie dort und versuche es erneut.',
    pushPending:
      'Liga-Mitteilungen sind ausgewählt. Die Serverregistrierung ist noch nicht bestätigt; dein Ergebnis findest du jederzeit hier.',
    pushRegistered: 'Liga-Mitteilungen sind auf diesem Gerät eingerichtet.',
    level_pp: 'pp · $t(glossary:dynamicPianissimo)',
    meaning_pp: 'sehr leise',
    level_p: 'p · $t(glossary:dynamicPiano)',
    meaning_p: 'leise',
    level_mp: 'mp · $t(glossary:dynamicMezzoPiano)',
    meaning_mp: 'mäßig leise',
    level_mf: 'mf · $t(glossary:dynamicMezzoForte)',
    meaning_mf: 'mäßig laut',
    level_f: 'f · $t(glossary:dynamicForte)',
    meaning_f: 'laut',
    level_ff: 'ff · $t(glossary:dynamicFortissimo)',
    meaning_ff: 'sehr laut',
    level_fff: 'fff · $t(glossary:dynamicFortississimo)',
    meaning_fff: 'äußerst laut',
  },

  review: {
    title: 'Wiederholen',
    intro: 'Frische Gelerntes auf. Deine Antworten bestimmen, wann es wieder dran ist.',
    emptyTitle: 'Alles aufgefrischt',
    empty: 'Gerade ist nichts fällig. Lerne weiter oder schau später wieder vorbei.',
    newTitle: 'Noch nichts zu wiederholen',
    new: 'Nach deinen ersten Lektionen findest du hier gelernte Fähigkeiten und Wissenskarten.',
    due: '$t(review.dueSkills, {"count": {{skills}}}) und $t(review.dueCards, {"count": {{cards}}}) sind fällig.',
    dueSkills_one: '{{count}} Fähigkeit',
    dueSkills_other: '{{count}} Fähigkeiten',
    dueCards_one: '{{count}} Wissenskarte',
    dueCards_other: '{{count}} Wissenskarten',
    onlySkills_one: '{{count}} Fähigkeit ist fällig.',
    onlySkills_other: '{{count}} Fähigkeiten sind fällig.',
    onlyCards_one: '{{count}} Wissenskarte ist fällig.',
    onlyCards_other: '{{count}} Wissenskarten sind fällig.',
    open: 'Wiederholungen ansehen',
    skillsTitle: 'Fällige Fähigkeiten',
    skillsStart: 'Fähigkeiten wiederholen',
    cardsTitle: 'Fällige Wissenskarten',
    cardsStart: 'Wissenskarten wiederholen',
    cardOpen: 'Karte öffnen: {{title}}',
    nextCard: 'Nächste Karte',
    recall:
      'Was weißt du noch darüber? Erinnere dich zuerst selbst. Decke dann die Erklärung und das Beispiel auf.',
    reveal: 'Erklärung aufdecken',
    rate: 'Wie gut konntest du dich erinnern?',
    again: 'Nicht gewusst',
    hard: 'Mit Mühe gewusst',
    good: 'Gewusst',
    easy: 'Mühelos gewusst',
    ratingHelp:
      'Bewerte, wie gut du dich erinnert hast, bevor du die Erklärung gesehen hast. „Nicht gewusst“ bedeutet, dass du die Erklärung gebraucht hast.',
    scheduled: 'Nächste Wiederholung: {{date}}',
    saving: 'Wiederholung wird gespeichert …',
    saved: 'Wiederholung gespeichert.',
    error: 'Speichern hat nicht geklappt. Deine Einschätzung bleibt zum erneuten Versuch erhalten.',
    retry: 'Erneut speichern',
    back: 'Zu den Wiederholungen',
    next: 'Nächste Fälligkeit: {{date}}',
    noRewards:
      'Diese Wiederholung frischt Gelerntes auf. Sie schaltet keine Lektionen frei und vergibt keine XP oder Münzen.',
    backlog:
      'Es sind viele Wiederholungen offen. Schon eine kurze Runde hilft. Du kannst jederzeit pausieren.',
    memory:
      'Du lernst ohne dauerhaften Speicher. Deine Wiederholungen gelten nur für diese Sitzung.',
  },
  adaptive: {
    weaknessTitle: 'Schwächen trainieren',
    weaknessIntro:
      'Zehn Aufgaben aus bis zu drei Fähigkeiten, die dir im bereits erreichten Stoff noch schwerfallen. Ohne Kursfreischaltung, XP oder Münzen.',
    weaknessEmpty:
      'Beantworte zunächst einige Aufgaben selbstständig. Sobald zu einer erreichten Fähigkeit mindestens zwei Antworten vorliegen, kannst du hier gezielt üben.',
    weaknessStart: 'Gezielt üben',
    lessonHint:
      'Reihenfolge und Wiederholungen richten sich nach deinem bisherigen Lernen. Alle neuen Aufgaben bleiben enthalten; passende Fragen zielen auf etwa 70–85 % Erfolg.',
    practiceLabel: 'Gezieltes Üben',
    returnPractice: 'Zurück zum Üben',
    focusSkills: 'Dein Fokus: {{skills}}',
    practiceResult:
      'Deine selbstständig beantworteten Aufgaben helfen bei der nächsten Auswahl. Dieser Übungsdurchgang schaltet keine Lektionen frei und vergibt keine XP oder Münzen.',
  },
  privacy: {
    title: 'Datenschutz und Daten',
    body: 'Du entscheidest über optionale Verarbeitung. Dein Lernen funktioniert auch ohne Statistik und Marketing.',
    retentionTitle: 'Wie lange bleiben deine Lerndaten?',
    retention:
      'Einzelantworten und detaillierte Lernnachweise werden zwölf Monate aufbewahrt. Danach bleiben knappe, bestätigte Fortschritte und Lernstatistiken erhalten.',
    choices: 'Deine Einwilligungen',
    analytics: 'Nutzungsstatistik',
    inactive: 'Nicht aktiv',
    marketing: 'Marketing-E-Mails',
    optionalLater:
      'Marketing ist derzeit nicht aktiv. Jede optionale Verarbeitung braucht eine eigene Information und deine ausdrückliche Wahl.',
    pending:
      'Deine Änderung muss noch gesichert und gegebenenfalls mit dem Konto synchronisiert werden. Ein Widerruf stoppt die lokale Verarbeitung sofort.',
    retry: 'Änderungen erneut synchronisieren',
    exportTitle: 'Deine Daten mitnehmen',
    exportBody:
      'Lade deine Konto- und lokalen Lerndaten als JSON-Datei herunter. Zugangsschlüssel und Sitzungstoken werden nicht exportiert. Bewahre die Datei privat auf.',
    guestBody:
      'Als Gast kannst du deine auf diesem Gerät gespeicherten Lerndaten herunterladen. Es gibt kein Konto auf dem Server.',
    export: 'Daten herunterladen',
    exported: 'Die Datei wurde zum Speichern oder Teilen übergeben.',
    deleteTitle: 'Konto löschen',
    deleteBody:
      'Die Kontolöschung entfernt dein Konto und seine Lerndaten. Laufende Store- oder Web-Abos werden dadurch nicht gekündigt. Prüfe zuerst deine Abo-Verwaltung.',
    delete: 'Kontolöschung öffnen',
    confirmTitle: 'Konto dauerhaft löschen?',
    confirmBody:
      'Dieser Schritt löscht dein Konto, Antworten, Fortschritt und Tutor-Verlauf. Die Daten dieses Kontos werden auch von diesem Gerät entfernt. Ein bereits gespeicherter Export bleibt in deiner Verantwortung.',
    ackSubscriptions: 'Ich weiß, dass die Kontolöschung laufende Abos nicht kündigt.',
    confirmDelete: 'Konto endgültig löschen',
    cancel: 'Abbrechen',
    deleted: 'Konto und eigene Lerndaten gelöscht',
    externalPending:
      'Löschaufträge bei externen Anbietern sind noch in Bearbeitung. Der Beleg bestätigt die Kontolöschung, noch keine vollständige Löschung bei diesen Anbietern.',
    externalCompleted:
      'Die dokumentierten Anbieteraufträge sind abgeschlossen. Du kannst den Löschbeleg speichern.',
    saveReceipt: 'Löschbeleg speichern',
    working: 'Deine Anfrage wird bearbeitet …',
    error_consent: 'Deine Wahl konnte noch nicht gespeichert werden. Bitte versuche es erneut.',
    error_export:
      'Der Export konnte nicht vollständig erstellt werden. Prüfe deine Verbindung und versuche es erneut.',
    error_delete:
      'Die Löschung konnte nicht vollständig bestätigt werden. Versuche es erneut; dieselbe Anfrage wird weiterbearbeitet.',
    error_reauth: 'Bitte bestätige deine E-Mail-Anmeldung erneut, bevor du dein Konto löschst.',
  },
  legal: {
    title: 'Rechtliche Informationen',
    footer: 'Impressum & Recht',
    preparation:
      'Harmonia ist noch in Vorbereitung. Geprüfte Rechtstexte und Betreiberangaben müssen vor Veröffentlichung bereitstehen.',
    pending: 'Noch nicht verfügbar',
    withdrawal: 'Widerrufsinformationen',
    aiTitle: 'Über den KI-Tutor',
    aiBody:
      'Der Tutor ist eine KI und kann Fehler machen. Eine getrennte Musiktheorie-Engine bewertet die Aufgaben. KI-Antworten ersetzen keine fachliche Prüfung.',
  },

  paywall: {
    title: 'Abos vergleichen',
    headline: 'Lerne, so viel du willst',
    ready: 'Du bist startklar',
    readyTitle: 'Alles bereit',
    readyBody: 'Deine erste Lektion wartet. Alle Lektionen der Stufen 1 und 2 sind gratis.',
    period: 'Zahlungsweise',
    energy: 'Lernenergie',
    unlimited: 'Unbegrenzte Lernenergie',
    remaining: '{{count}} von {{total}} Energiepunkten',
    refill: 'Ein neuer Energiepunkt alle {{minutes}} Minuten, bis der Vorrat voll ist.',
    nextEnergy: 'Nächster Energiepunkt um {{time}}.',
    reservation:
      'Ein neuer Durchgang reserviert einen Punkt pro Aufgabe. Hinweise und Fehlerwiederholungen darin brauchen keine weitere Energie.',
    loading: 'Zugang wird geprüft …',
    accessError:
      'Der Zugang konnte nicht geprüft werden. Prüfe deine Verbindung und versuche den Start erneut.',
    compare: 'Gratis, Premium und Max',
    compare_core: 'Gratis und Premium',
    reason_settings: 'Mit Premium wartest du nie auf neue Lernenergie.',
    reason_onboarding: 'Du kannst gratis beginnen und diese Auswahl überspringen.',
    reason_limit:
      'Für diesen neuen Durchgang reicht deine Energie noch nicht. Warte auf die Auffüllung oder sieh dir Premium an.',
    reason_premium: 'Diese Kursstufe gehört zu Premium.',
    reason_tutor: 'Der KI-Tutor gehört zu Premium und Max und hat ein eigenes Kontingent.',
    skip: 'Gratis weiterlernen',
    close: 'Zurück zum Lernen',
    course_free: 'Veröffentlichte Grundlagen bis Stufe\u00A02',
    course_premium: 'Alle veröffentlichten Kursstufen',
    course_max: 'Alle veröffentlichten Kursstufen',
    energyLimited: 'Lernenergie füllt sich wieder auf',
    tutor_free: 'Kein KI-Tutor',
    tutor_premium: 'KI-Tutor mit eigenem Kontingent',
    tutor_max: 'KI-Tutor mit erweitertem Kontingent',
    maxPreparing:
      'Max ist in Vorbereitung. Weitere Funktionen werden erst angeboten, wenn sie verfügbar sind.',
    learningRule:
      'Voraussetzungen und die Bestehensschwelle bleiben für alle gleich. Ein Abo überspringt keine Lernschritte.',
    monthly: 'Monatlich',
    annual: 'Jährlich',
    per_monthly: 'pro Monat',
    per_annual: 'pro Jahr',
    perMonth: 'umgerechnet {{price}} pro Monat',
    saving: '{{percent}}\u00A0% günstiger',
    done: '{{tier}} ist freigeschaltet',
    doneBody: 'Ab jetzt lernst du ohne Energiegrenze.',
    waiting: 'Bestätigung steht noch aus',
    unavailable: 'Abos sind derzeit nicht zum Kauf freigegeben. Du kannst gratis weiterlernen.',
    purchaseTerms:
      'Die angezeigten Preise kommen aus dem Store. Vor dem Kauf gelten dessen Bestätigung und die verlinkten Vertragsbedingungen. Keine kostenlose Probezeit wird zugesagt.',
    terms: 'Vertragsbedingungen',
    privacy: 'Datenschutz',
    imprint: 'Impressum',
  },
  cancellation: {
    title: 'Verträge hier kündigen',
    body: 'Hier kannst du ohne Anmeldung eine Kündigung für dein Web-Abo erklären. Abos aus dem Apple App Store oder Google Play verwaltest du im jeweiligen Store.',
    name: 'Vollständiger Name',
    email: 'E-Mail-Adresse des Vertrags',
    contract: 'Vertragskennung (optional)',
    product: 'Welches Web-Abo?',
    kind: 'Art der Kündigung',
    ordinary: 'Ordentliche Kündigung',
    extraordinary: 'Außerordentliche Kündigung',
    withdrawal: 'Widerruf',
    reason: 'Kündigungsgrund',
    date: 'Gewünschter Beendigungszeitpunkt',
    dateBody: 'Wähle den frühestmöglichen Zeitpunkt oder gib ein Datum als JJJJ-MM-TT ein.',
    earliest: 'Frühestmöglich',
    continue: 'Kündigung prüfen',
    review: 'Kündigung überprüfen',
    reviewBody:
      'Mit dem nächsten Button sendest du diese Kündigungserklärung. Eine bestätigte Vertragsbeendigung wird gesondert bearbeitet.',
    submit: 'Jetzt kündigen',
    edit: 'Angaben bearbeiten',
    received: 'Kündigungserklärung eingegangen',
    receipt: 'Eingangsbeleg {{id}} · {{time}}',
    receivedBody:
      'Die Erklärung ist gespeichert. Vertragszuordnung, Beendigungsdatum und Bestätigung sind noch in Bearbeitung. Dies bestätigt den Eingang, noch keine abgeschlossene Vertragsbeendigung.',
    download: 'Eingangsbeleg speichern',
    error_schema:
      'Bitte prüfe Name, E-Mail-Adresse, Datum und bei außerordentlicher Kündigung den Grund.',
    error_send:
      'Die Erklärung konnte nicht bestätigt werden. Versuche es erneut; dieselbe Erklärung wird nicht doppelt gespeichert.',
    sending: 'Kündigungserklärung wird gesendet …',
  },

  withdrawal: {
    title: 'Vertrag widerrufen',
    body: 'Hier widerrufst du einen Vertrag über ein Web-Abo innerhalb der Widerrufsfrist. Eine Anmeldung ist nicht nötig. Abos aus dem Apple App Store oder Google Play widerrufst du beim jeweiligen Store.',
    name: 'Vollständiger Name',
    email: 'E-Mail-Adresse für die Eingangsbestätigung',
    contract: 'Welchen Vertrag widerrufst du?',
    contractHint: 'Zum Beispiel die Bestellnummer oder „Premium-Jahresabo vom 03.01.2027“.',
    product: 'Welches Web-Abo?',
    declaration: 'Hiermit widerrufe ich den folgenden Vertrag.',
    continue: 'Weiter',
    review: 'Widerruf überprüfen',
    reviewBody: 'Mit „Widerruf bestätigen“ sendest du diesen Widerruf ab.',
    submit: 'Widerruf bestätigen',
    edit: 'Angaben bearbeiten',
    received: 'Widerruf eingegangen',
    receipt: 'Eingangsbestätigung {{id}} · eingegangen am {{time}}',
    receivedBody:
      'Dein Widerruf ist bei uns eingegangen. Speichere diese Bestätigung. Die Erstattung bearbeiten wir gesondert.',
    download: 'Eingangsbestätigung speichern',
    error_schema:
      'Bitte gib deinen Namen, eine gültige E-Mail-Adresse und den Vertrag an, den du widerrufen willst.',
    error_send:
      'Der Widerruf konnte nicht gesendet werden. Versuche es erneut; derselbe Widerruf wird nicht doppelt gespeichert.',
    sending: 'Widerruf wird gesendet …',
  },

  operatorAdmin: {
    title: 'Firmendaten',
    body: 'Diese Angaben erscheinen im Impressum, in den Rechtstexten, auf der Website und in den Stores. Nur Admin-Konten können sie ändern.',
    entry: 'Firmendaten (Admin)',
    loading: 'Firmendaten werden geladen …',
    noAccess: 'Dieses Konto ist kein Admin-Konto.',
    signIn: 'Melde dich mit deinem Admin-Konto an, um die Firmendaten zu bearbeiten.',
    unavailable:
      'Die Firmendaten sind gerade nicht erreichbar. Bitte später noch einmal versuchen.',
    save: 'Speichern',
    saving: 'Wird gespeichert …',
    saved: 'Gespeichert (Stand {{revision}}).',
    conflict:
      'Jemand hat die Angaben inzwischen geändert. Lade neu und trage deine Änderung noch einmal ein.',
    reload: 'Neu laden',
    invalid: 'Bitte prüfe die Eingaben: {{message}}',
    missing: 'Für die Veröffentlichung fehlen noch: {{fields}}',
    complete: 'Alle Pflichtangaben sind vorhanden.',
    required: 'Pflichtangabe',
    buildHint:
      'Neue Angaben erscheinen in Website, Rechtstexten und Stores mit dem nächsten Build (pnpm betreiber:pull).',
    section_brand: 'App',
    section_operator: 'Betreiber (Impressum)',
    section_contact: 'Kontakt',
    section_dataProtectionOfficer: 'Datenschutzbeauftragte Person',
    section_web: 'Website',
    field_brand_appName: 'App-Name',
    help_brand_appName: 'Erscheint als Name der App, auf der Website und in den Rechtstexten.',
    field_operator_companyName: 'Firmenname bzw. vollständiger Name',
    help_operator_companyName:
      'So, wie er im Handelsregister steht. Bei Einzelunternehmen Vor- und Nachname.',
    field_operator_legalForm: 'Rechtsform',
    help_operator_legalForm: 'Zum Beispiel Einzelunternehmen, UG (haftungsbeschränkt), GmbH.',
    field_operator_representative: 'Vertretungsberechtigte Person',
    help_operator_representative:
      'Bei UG/GmbH die Geschäftsführung. Bei Einzelunternehmen leer lassen.',
    field_operator_street: 'Straße und Hausnummer',
    help_operator_street: 'Ladungsfähige Anschrift, kein Postfach.',
    field_operator_postalCode: 'Postleitzahl',
    field_operator_city: 'Ort',
    field_operator_country: 'Land',
    help_operator_country: 'Zum Beispiel Deutschland.',
    field_operator_email: 'E-Mail für Impressum und Verträge',
    help_operator_email: 'Muss schnell erreichbar sein.',
    field_operator_phone: 'Telefon',
    help_operator_phone: 'Empfohlen als zweiter Kontaktweg.',
    field_operator_registerCourt: 'Registergericht',
    help_operator_registerCourt: 'Nur bei Eintrag im Handelsregister, z. B. „Amtsgericht München“.',
    field_operator_registerNumber: 'Registernummer',
    help_operator_registerNumber: 'Zum Beispiel „HRB 123456“.',
    field_operator_vatId: 'Umsatzsteuer-Identifikationsnummer',
    help_operator_vatId: 'Nur falls vorhanden, z. B. DE123456789. Keine Steuernummer.',
    field_operator_contentResponsible: 'Inhaltlich verantwortlich (§ 18 Abs. 2 MStV)',
    help_operator_contentResponsible: 'Nur falls die Kanzlei das verlangt. Sonst leer lassen.',
    field_contact_supportEmail: 'Support-Adresse',
    help_contact_supportEmail: 'Wird auf der Website, in den Stores und in der App genannt.',
    field_contact_privacyEmail: 'Datenschutz-Kontakt',
    help_contact_privacyEmail: 'Leer lassen, um die Impressums-E-Mail zu verwenden.',
    field_dataProtectionOfficer_name: 'Datenschutzbeauftragte Person',
    help_dataProtectionOfficer_name: 'Nur falls benannt.',
    field_dataProtectionOfficer_email: 'E-Mail der datenschutzbeauftragten Person',
    field_web_publicOrigin: 'Öffentliche Web-Adresse',
    help_web_publicOrigin: 'Mit https und ohne Pfad, z. B. https://harmonia-app.de',
  },
  billing: {
    tier_free: 'Gratis',
    tier_premium: 'Premium',
    tier_max: 'Max',
    title: 'Abonnement',
    accountBound: 'Dein Abo gehört zu deinem Harmonia-Konto und gilt auf deinen Geräten.',
    signInBody: 'Melde dich vor einem Kauf oder einer Wiederherstellung mit deinem Konto an.',
    signIn: 'Zum Konto',
    status: 'Dein Zugang: {{tier}}',
    ends: 'Gekündigt. Zugang bis {{date}}.',
    validUntil: 'Zugang bis {{date}}.',
    billingIssue: 'Es gibt ein Zahlungsproblem. Prüfe die Zahlung in der Abo-Verwaltung.',
    simulation: 'Lokaler Abo-Test. Es erfolgt keine Zahlung.',
    loading: 'Abonnement wird geladen …',
    unconfigured: 'Abonnements sind hier noch nicht für Käufe eingerichtet.',
    error: 'Der Abo-Status konnte nicht geladen werden. Versuche es erneut.',
    offers: 'Verfügbare Abonnements',
    noOffers: 'Zurzeit ist kein passendes Angebot verfügbar.',
    monthly: '{{price}} pro Monat',
    annual: '{{price}} pro Jahr',
    renewal:
      'Verlängert sich automatisch zum angezeigten Preis, bis du kündigst. Die Kaufbestätigung zeigt die verbindlichen Bedingungen.',
    buyMonthly: '{{tier}} monatlich abonnieren',
    buyAnnual: '{{tier}} jährlich abonnieren',
    manageExisting:
      'Verwalte dein bestehendes Abo beim Anbieter. So vermeidest du ein zweites Abo.',
    purchased: 'Dein Abo ist freigeschaltet.',
    pending:
      'Der Kauf wurde abgeschlossen. Die Freischaltung wird noch bestätigt. Aktualisiere den Status; kaufe nicht erneut.',
    restored: 'Dein Abo wurde wiederhergestellt.',
    none: 'Für dieses Konto wurde kein aktives Abo gefunden.',
    canceled: 'Kauf abgebrochen.',
    storePending: 'Die Zahlung wartet auf Bestätigung durch den Anbieter. Kaufe nicht erneut.',
    restore: 'Käufe wiederherstellen',
    restoreBody:
      'Verwende das Harmonia-Konto des ursprünglichen Kaufs. Im Web wird dein Konto erneut geprüft; auf iOS und Android zusätzlich dein Store-Konto.',
    refresh: 'Status aktualisieren',
    manage: 'Abo verwalten oder kündigen',
    linkError: 'Die Abo-Verwaltung konnte nicht geöffnet werden. Versuche es erneut.',
  },
  tutor: {
    title: 'KI-Tutor',
    disclosure:
      'Du sprichst mit einer KI. Sie kann Fehler machen. Vergleiche Erklärungen mit den Quellen und melde unpassende Antworten.',
    premium: 'Der KI-Tutor gehört zu Premium und Max. Freies Üben bleibt verfügbar.',
    guest: 'Melde dich mit deinem Konto an, um den Tutor und deinen privaten Verlauf zu verwenden.',
    signIn: 'Zum Konto',
    practice: 'Frei üben',
    stageTitle: 'Frag nach, bis es klar ist',
    startTitle: 'Was möchtest du wissen?',
    startText:
      'Frag in deinen eigenen Worten. Wenn es hilft, zeigt dir der Tutor ein geprüftes Notenbeispiel zum Anhören.',
    suggestions: 'Zum Einstieg',
    abilities: 'Das kann der Tutor',
    abilityExamples: 'Er zeigt geprüfte Notenbeispiele, die du dir anhören kannst.',
    abilitySources: 'Er nennt Quellen aus der Harmonia-Bibliothek, wenn es passende gibt.',
    abilityTasks: 'Er gibt dir bei Aufgaben Hinweise und erklärt dir die Lösung.',
    abilityPrivate:
      'Andere Konten sehen deine Gespräche nicht, und du kannst sie jederzeit löschen.',
    sampleTitle: 'Ein Beispiel',
    sampleNote: 'Dieses Gespräch haben wir vorbereitet. Deine eigenen Fragen beantwortet die KI.',
    sampleAnswer:
      'Zähle zuerst die Tonnamen: C, D, E sind drei, das ist eine $t(glossary:third). Zähle dann die $t(glossary:semitone_other): Von C nach E sind es vier. Eine $t(glossary:third), die vier $t(glossary:semitone_other) umfasst, heißt große $t(glossary:third).',
    newChat: 'Neue Frage beginnen',
    history: 'Gespräche ansehen',
    historyTitle: 'Deine Gespräche',
    historyAll: 'Alle Gespräche',
    historyLoading: 'Gespräche werden geladen …',
    historyError: 'Deine Gespräche konnten nicht geladen werden.',
    emptyHistory: 'Noch keine gespeicherten Gespräche.',
    conversationOpen: 'Gerade geöffnet',
    conversationLoading: 'Gespräch wird geladen …',
    kind_chat: 'Freie Frage',
    kind_hint: 'Hinweis',
    kind_explain: 'Erklärung',
    kind_solution: 'Lösungsweg',
    moreConversations: 'Weitere Gespräche laden',
    older: 'Ältere Nachrichten laden',
    historyLimit:
      'Bis zu 1000 Nachrichten werden hier angezeigt. Beginne für weitere Fragen ein neues Gespräch.',
    deleteNamed: 'Gespräch löschen: {{name}}',
    deleteError: 'Das Gespräch wurde nicht gelöscht. Versuche es noch einmal.',
    deleteTitle: 'Dieses Gespräch löschen?',
    deleteBody:
      'Alle Nachrichten, Quellen und Meldungen zu diesem Gespräch werden dauerhaft gelöscht. Dein Tageskontingent wird dadurch nicht zurückgesetzt.',
    confirmDelete: 'Dauerhaft löschen',
    cancel: 'Abbrechen',
    questionLabel: 'Deine Musikfrage',
    placeholder: 'Deine Frage zur Musik',
    placeholderNext: 'Frag nach',
    send: 'Frage senden',
    stop: 'Antwort stoppen',
    sending: 'Der KI-Tutor antwortet …',
    you: 'Du',
    assistant: 'KI-Tutor',
    simulation: 'Lokaler Test · Diese Antwort ist simuliert.',
    language: 'Antwortsprache: {{language}}',
    task: 'Deine Aufgabe',
    why: 'Warum? Mit KI erklären',
    aiHint: 'KI-Hinweis {{level}} ergänzen',
    aiSolution: 'Lösung mit KI erklären',
    requestExplain:
      'Bitte erkläre meine bewertete Antwort und zeige ein passendes, geprüftes Beispiel, wenn es der Erklärung hilft.',
    requestHint:
      'Bitte ergänze den aktuellen Hinweis mit einem Denkanstoß. Verrate die Lösung nicht.',
    requestSolution:
      'Bitte erkläre die Lösung dieser Aufgabe direkt. Verwende ein geprüftes Beispiel, wenn es hilft.',
    taskSend_explain: 'Erklärung anfordern',
    taskSend_hint: 'KI-Hinweis anfordern',
    taskSend_solution: 'Lösung erklären lassen',
    taskTitle_explain: 'Warum ist das so?',
    yourAnswer: 'Deine Antwort: {{answer}}',
    taskTitle_hint: 'Noch ein Denkanstoß?',
    taskTitle_solution: 'So kommst du zur Lösung',
    taskText_explain:
      'Der Tutor kennt deine Aufgabe und deine Antwort. Er erklärt dir, worauf es ankommt.',
    taskText_hint:
      'Der Tutor kennt deine Aufgabe. Er hilft dir weiter, ohne die Lösung zu verraten.',
    taskText_solution: 'Der Tutor kennt deine Aufgabe und erklärt dir den Weg zur Lösung.',
    source: 'Quelle {{number}}: {{title}} – {{heading}}',
    sources: 'Quellen dieser Antwort',
    previewSource: 'Interne Quelle · fachliche Freigabe steht aus.',
    noSource: 'Diese Antwort hat keinen geprüften Quellenverweis aus der Harmonia-Bibliothek.',
    invalidSource: 'Ein Quellenverweis konnte nicht geprüft werden und wird nicht verlinkt.',
    example: 'Geprüftes Notenbeispiel',
    invalidExample: 'Ein Beispiel konnte nicht geprüft werden und wird nicht angezeigt.',
    report: 'KI-Antwort melden',
    reportTitle: 'Diese KI-Antwort melden',
    reportLabel: 'Was sollte verbessert werden?',
    reportBody:
      'Die Meldung wird deinem Konto und genau dieser gespeicherten Antwort zugeordnet. Bitte keine persönlichen Angaben eintragen.',
    reportSent: 'Deine Meldung wurde gespeichert. Danke.',
    reportError:
      'Die Meldung ist noch nicht bestätigt. Sende sie erneut mit denselben Angaben oder brich ab.',
    reportSubmit: 'Meldung senden',
    reportSending: 'Meldung wird gesendet …',
    report_incorrect: 'Fachlich falsch',
    report_unclear: 'Unverständlich',
    report_inappropriate: 'Unpassend',
    report_technical: 'Technischer Fehler',
    reportCategoryOther: 'Anderes',
    remaining: 'Heute noch {{remaining}} von {{limit}} Fragen',
    reset: 'Neues Tageskontingent: {{date}}',
    refresh: 'Status und Kontingent aktualisieren',
    accountLoading: 'Kontingent wird geladen …',
    accountError: 'Dein Kontingent konnte nicht geladen werden.',
    retry: 'Dieselbe Antwort erneut abrufen',
    retryHint:
      'Die ursprüngliche Anfrage bleibt erhalten. Erneutes Abrufen startet keine zweite kostenpflichtige Antwort.',
    status_complete: 'Antwort abgeschlossen.',
    status_refused: 'Der Tutor hat diese Anfrage abgelehnt.',
    status_partial: 'Diese Antwort ist unvollständig.',
    status_failed: 'Die Antwort konnte nicht erstellt werden.',
    status_cancelled: 'Die Antwort wurde gestoppt.',
    suggestionIntervals: 'Wie bestimme ich ein Intervall?',
    suggestionRhythm: 'Wie unterscheiden sich Puls und Tempo?',
    suggestionSources: 'Wie prüfe ich eine musikalische Quelle?',
    error_auth: 'Bitte melde dich erneut an.',
    error_unconfigured: 'Der Kontodienst ist noch nicht verfügbar.',
    error_unavailable: 'Der KI-Tutor ist derzeit nicht verfügbar. Du kannst weiter üben.',
    error_subscription:
      'Für neue Tutor-Antworten brauchst du Premium oder Max. Deine bisherigen Gespräche bleiben lesbar.',
    error_quota: 'Dein Tageskontingent ist aufgebraucht. Du kannst morgen wieder fragen.',
    error_rate: 'Bitte warte einen Moment, bevor du erneut fragst.',
    error_budget: 'Heute können derzeit keine weiteren Tutor-Antworten erstellt werden.',
    error_busy: 'Eine Antwort läuft noch. Warte kurz und rufe dieselbe Anfrage erneut ab.',
    error_context: 'Der Gesprächskontext passt nicht mehr. Beginne eine neue Frage.',
    error_deleted: 'Dieses Gespräch wurde gelöscht. Beginne eine neue Frage.',
    error_content:
      'Die Aufgabe ist in dieser Version nicht mehr verfügbar. Öffne sie erneut aus dem Lernpfad.',
    error_network:
      'Die Verbindung ist unterbrochen. Deine bisher empfangene Antwort bleibt sichtbar.',
    error_protocol:
      'Die Antwort konnte nicht vollständig gelesen werden. Rufe dieselbe Anfrage erneut ab.',
    error_cancelled:
      'Du hast die Antwort gestoppt. Ein bereits begonnener Aufruf kann dein Kontingent verbraucht haben.',
    error_history:
      'Die Antwort ist abgeschlossen, aber der gespeicherte Verlauf konnte nicht geladen werden. Rufe dieselbe Anfrage erneut ab.',
    error_storage: 'Der Abschluss wurde nicht bestätigt. Rufe dieselbe Anfrage erneut ab.',
    error_attempt_required:
      'Prüfe zuerst eine Antwort auf diese Aufgabe. Danach kannst du die KI um eine Erklärung oder Lösung bitten.',
    error_attempt_invalid:
      'Deine Antwort konnte nicht bestätigt werden. Öffne die Aufgabe erneut und prüfe deine Antwort.',
    error_attempt_expired:
      'Die Bestätigung deiner Antwort ist abgelaufen. Sende deine Frage erneut.',
  },
  article: {
    title: 'Wissensartikel',
    loading: 'Artikel wird geöffnet …',
    unavailable:
      'Diese Quelle ist in dieser App-Version nicht verfügbar. Der Artikel wurde geändert, zurückgezogen oder noch nicht veröffentlicht.',
    retry: 'Quelle erneut prüfen',
    draft: 'Interne Vorschau · Dieser Artikel wartet noch auf die fachliche Freigabe.',
    version: 'Artikelversion {{version}}',
    sourceLanguage: 'Sprache der zitierten Quelle: {{language}}',
    citedSection: 'Zitierter Abschnitt',
    extent: '{{sections}} Abschnitte, {{examples}} Klangbeispiele',
    position: 'Abschnitt {{current}} von {{total}}',
    sections: 'In diesem Artikel',
    openSection: '{{heading}}, gerade geöffnet',
    next: 'Nächster Abschnitt',
    previous: 'Voriger Abschnitt',
    done: 'Fertig',
  },
  motivation: {
    writeError:
      'Die Änderung wurde nicht gespeichert. Dein bisheriger Stand bleibt erhalten; bitte versuche die Änderung erneut.',
    details: 'Serie und Streak-Schutz ansehen',
    purchaseRejected:
      'Ein Schutzkauf wurde abgelehnt und nicht abgebucht. Prüfe nach der Synchronisation Guthaben und Vorrat.',
    openSettings: 'Geräteeinstellungen öffnen',
    coinRules:
      '{{first}} Münzen für eine erstmals bestandene Lektion, {{repeat}} für eine bestandene Wiederholung.',
    dailyTitle: 'Dein Tagesziel',
    dailyProgress: '{{xp}} von {{goal}} XP',
    goalReached: 'Tagesziel erreicht. Gut geübt!',
    goalRemaining: 'Noch {{xp}} XP bis zum Tagesziel.',
    series_one: '{{count}} Lerntag in Folge',
    series_other: '{{count}} Lerntage in Folge',
    stock: '{{available}} von 2 auf Vorrat',
    nextFreeze_one: 'Noch {{count}} erfolgreicher Lerntag bis zum nächsten kostenlosen Schutz.',
    nextFreeze_other: 'Noch {{count}} erfolgreiche Lerntage bis zum nächsten kostenlosen Schutz.',
    coins_one: '{{count}} Münze',
    coins_other: '{{count}} Münzen',
    protection: 'Streak-Schutz',
    stat_series_one: 'Lerntag in Folge',
    stat_series_other: 'Lerntage in Folge',
    stat_longest: 'Längste Serie',
    stat_xp: 'XP gesamt',
    stat_coins_one: 'Münze',
    stat_coins_other: 'Münzen',
    buyFreeze: 'Streak-Schutz für {{cost}} Münzen kaufen',
    buyError:
      'Der Schutz konnte nicht gekauft werden. Prüfe dein Guthaben und den verfügbaren Vorrat.',
    estimated:
      'Auf diesem Gerät berechnet. Das Konto bestätigt XP und Münzen nach der Synchronisation.',
    travel: 'Deine Serie berücksichtigt Zeitzonenwechsel auf Reisen.',
    loadError:
      'Dein Motivationsstand konnte nicht geladen werden. Gespeicherte Daten bleiben erhalten.',
    syncError: 'Noch nicht synchronisiert. Deine Lernnachweise und Käufe bleiben auf diesem Gerät.',
    retry: 'Erneut synchronisieren',
    remindersTitle: 'Lernerinnerungen',
    remindersBody:
      'Eine freundliche Erinnerung zur gewählten Ortszeit, wenn du heute noch nicht geübt hast. Höchstens eine pro Tag, mit Ruhezeit von 21 bis 8 Uhr.',
    remindersEnabled: 'Lernerinnerungen aktivieren',
    allowNotifications: 'Benachrichtigungen erlauben',
    webReminders: 'Web-Push folgt später. Du kannst hier deine gewünschte Uhrzeit speichern.',
    memoryReminders: 'In einer vorübergehenden Sitzung werden keine Erinnerungen eingerichtet.',
    permissionDenied:
      'Benachrichtigungen sind im Betriebssystem ausgeschaltet. Du kannst sie in den Geräteeinstellungen erlauben.',
    localReminder:
      'Lokale Erinnerungen sind auf diesem Gerät geplant. Sie funktionieren auch ohne Konto.',
    remoteReminder: 'Push-Erinnerungen sind für dein Konto aktiviert.',
    notificationError:
      'Die Erinnerungen konnten nicht eingerichtet werden. Du kannst weiterlernen und es später erneut versuchen.',
    retirePending: 'Die Deaktivierung alter Push-Erinnerungen wartet auf eine Verbindung.',
    notificationTitle: 'Zeit für ein bisschen Musik',
    notificationBody: 'Eine kleine Übung passt in deinen Tag. Harmonia wartet auf dich.',
    notificationChannel: 'Lernerinnerungen',
    coinsEarned_one: '+{{count}} Münze',
    coinsEarned_other: '+{{count}} Münzen',
    protectionHint:
      'Schutz bewahrt eine bestehende Serie an einem verpassten Tag. Er vergibt keine XP und zählt nicht als Lerntag.',
    coinHint:
      'Bestandene Lektionen verdienen Münzen. Ein Schutzkauf wird einmal gebucht; mehr als zwei Schutzvorräte sind nicht möglich.',
  },
  report: {
    title: 'Fehler melden',
    queueTitle: 'Inhaltsmeldungen',
    intro:
      'Was stimmt an dieser Aufgabe nicht? Wähle einen Bereich und beschreibe den Fehler, wenn du möchtest.',
    category: 'Bereich',
    'category-question': 'Frage',
    'category-answer': 'Antwort oder Bewertung',
    'category-feedback': 'Erklärung oder Hinweis',
    'category-notation': 'Notenbild',
    'category-audio': 'Hörbeispiel',
    'category-translation': 'Sprache oder Übersetzung',
    'category-other': 'Etwas anderes',
    message: 'Beschreibung (optional, bis zu 2000 Zeichen)',
    placeholder: 'Was hast du beobachtet? Was sollte stattdessen passieren?',
    privacy:
      'Die Meldung enthält die Aufgabe, ihre Variante, deine Eingabe und Hinweise. Bei Einstufungsfragen gehört der bisherige Testverlauf dazu. Bitte keine persönlichen Daten eingeben. Sie verändert deinen Lernfortschritt nicht.',
    guest:
      'Als Gast speicherst du die Meldung auf diesem Gerät. Bei deiner nächsten Anmeldung wird sie dem angemeldeten Konto zugeordnet und gesendet.',
    account:
      'Die Meldung bleibt auf diesem Gerät, bis sie gesendet wurde. Bei Netzproblemen versuchen wir es erneut.',
    memory:
      'Diese Sitzung speichert nur vorübergehend. Die Meldung geht beim Schließen verloren und wird nicht gesendet.',
    submit: 'Meldung speichern',
    saving: 'Meldung wird gespeichert …',
    saved: 'Meldung gespeichert',
    saveError:
      'Die Meldung konnte nicht gespeichert werden. Dein Text bleibt hier. Bitte versuche es erneut.',
    loadError:
      'Der Meldungsspeicher konnte nicht geladen werden. Gespeicherte Meldungen werden nicht überschrieben.',
    retry: 'Erneut versuchen',
    sending: 'Meldungen werden gesendet …',
    networkError:
      'Noch nicht gesendet. Deine Meldungen bleiben gespeichert. Bitte versuche es später erneut.',
    unavailableSource:
      'Eine Aufgabenquelle ist nicht mehr verfügbar. Die betroffene Meldung bleibt auf diesem Gerät und kann erneut gesendet werden.',
    queue: '{{pending}} ausstehend · {{sent}} gesendet',
    noDraft: 'Öffne „Fehler melden“ direkt bei einer Aufgabe, damit wir ihren Kontext kennen.',
    cancel: 'Zurück ohne Speichern',
    back: 'Zur Aufgabe zurück',
  },
  content: contentMessages.de,
  flow: {
    mixNew_one: '{{count}} Aufgabe zum aktuellen Stoff',
    mixNew_other: '{{count}} Aufgaben zum aktuellen Stoff',
    mixRepeat_one: '{{count}} Wiederholungsaufgabe',
    mixRepeat_other: '{{count}} Wiederholungsaufgaben',
    newMaterial: 'Aktueller Stoff',
    repetition: 'Bekanntes festigen',
    errorPractice: 'Fehler in neuer Variante üben',
    resumeTitle: 'Deine Lektion wartet',
    resumeHint:
      'Einführung, Antworten und Hinweise sind gespeichert. Du machst an derselben Stelle weiter.',
    resume: 'Lektion fortsetzen',
    newAttempt: 'Neuen Durchgang beginnen',
    changed: 'Die Aufgaben wurden aktualisiert',
    changedHint:
      'Der gespeicherte Durchgang passt nicht mehr zu den aktuellen Aufgaben. Beginne mit der neuen Fassung.',
    pauseTitle: 'Lektion pausieren?',
    pauseHint:
      'Du kannst diesen Durchgang später fortsetzen. Verwirfst du ihn, werden keine XP und kein Fortschritt vergeben.',
    continueHere: 'Hier weiterlernen',
    pauseLeave: 'Speichern und zurück zum Lernpfad',
    discard: 'Durchgang verwerfen',
    pause: 'Pausieren oder abbrechen',
    saveError:
      'Dein aktueller Stand konnte nicht gespeichert werden. Versuche es erneut, bevor du gehst.',
    saved: 'Dein aktueller Stand ist auf diesem Gerät gespeichert.',
    xp_one: '+{{count}} XP',
    xp_other: '+{{count}} XP',
    streak_one: '{{count}} Tag Lernserie',
    streak_other: '{{count}} Tage Lernserie',
    localReward: 'Lokal berechnet. Im Konto bestätigt der Server die XP nach der Synchronisierung.',
  },
  placement: {
    title: 'Einstufungstest',
    open: 'Einstufung ansehen',
    offer: 'Du bringst schon etwas mit? Finde deinen Startpunkt.',
    requested: 'Dein Test ist bereit. Finde jetzt deinen Startpunkt.',
    unavailable:
      'Der Einstufungstest braucht fachlich freigegebene Kursaufgaben. Für diese App-Version sind noch keine verfügbar. Du kannst inzwischen frei üben.',
    intro:
      '15–25 Aufgaben prüfen die wichtigsten Fähigkeiten aus Stufe 1–2. Die Schwierigkeit passt sich in jedem Bereich an deine Antworten an.',
    ruleTime: 'Keine Zeitbegrenzung. Du kannst pausieren oder früher beenden.',
    ruleHints: 'Hinweise helfen dir, zählen aber nicht als selbstständig gelöste Aufgaben.',
    ruleHearing: 'Hörfragen kannst du ohne Nachteil auslassen.',
    ruleXp: 'Der Test vergibt keine XP.',
    start: 'Test beginnen',
    restart: 'Mit den aktuellen Aufgaben neu starten',
    retake: 'Einstufungstest wiederholen',
    resume: 'Test fortsetzen',
    paused: 'Dein begonnener Test ist gespeichert. Setze ihn an derselben Stelle fort.',
    viewResult: 'Ergebnis ansehen',
    progress: 'Aufgabe {{current}} · höchstens {{max}}',
    progressLabel: 'Fortschritt des Einstufungstests',
    hearingPaused:
      'Hörfragen sind ausgelassen. Dafür wird kein Fehler und kein nachgewiesenes Hörniveau eingetragen.',
    pause: 'Pausieren und zurück',
    pauseHint:
      'Zurückgehen pausiert den Test. Beim Fortsetzen bleibt auch eine bereits geprüfte Antwort erhalten.',
    finishEarly: 'Test jetzt beenden',
    close: 'Zurück zum Lernbereich',
    discard: 'Begonnenen Test verwerfen',
    changed:
      'Die Aufgaben oder der gespeicherte Verlauf passen nicht mehr zu dieser App-Version. Starte einen neuen Test; deine Lektionen bleiben erhalten.',
    loadError:
      'Dein Test konnte nicht geladen werden. Versuche es erneut. Gespeicherte Daten werden nicht überschrieben.',
    saving: 'Dein Test wird gespeichert …',
    saveError:
      'Dein Test ist noch nicht gespeichert. Versuche es erneut, bevor du die App schließt.',
    resultTitle: 'Dein Einstieg',
    resultBody:
      'Deine Einstufung gilt getrennt für jeden Bereich. Wähle einen empfohlenen Einstieg oder wiederhole die Grundlagen freiwillig.',
    partialTitle: 'Vorläufiges Ergebnis',
    partialBody:
      'Du hast den Test früher beendet. Diese Stichprobe reicht nicht für das Überspringen von Einheiten. Die Empfehlungen beginnen bei den Grundlagen.',
    summary:
      '{{answered}}\u00a0beantwortet · {{correct}}\u00a0selbstständig\u00a0richtig · {{assisted}}\u00a0mit\u00a0Hilfe · {{skipped}}\u00a0ausgelassen',
    estimateHint:
      'Eine Schätzung aus wenigen Aufgaben, kein Zeugnis und kein Nachweis aller Fähigkeiten. Stufe 2 ist die obere Grenze dieses Tests.',
    notRated: 'Niveau noch nicht einschätzbar',
    foundation: 'Grundlagen noch nicht sicher nachgewiesen',
    level: 'Geschätztes Niveau: Stufe {{level}}',
    areaEvidence:
      '{{independent}}\u00a0selbstständig\u00a0beantwortet · {{correct}}\u00a0richtig · {{assisted}}\u00a0mit\u00a0Hilfe · {{skipped}}\u00a0ausgelassen',
    uncertain: 'Die Stichprobe ist klein oder uneinheitlich. Prüfe hier lieber die Grundlagen.',
    startPoint: 'Startpunkt: {{title}}',
    startLearning: 'Hier weiterlernen',
    startNamed: 'Weiterlernen: {{title}}',
    testedHint:
      'Als getestet eingeschätzte Einheiten bleiben freiwillig zugänglich. Sie zählen nicht als abgeschlossene Lektionen.',
    testedUnit: 'Getestet',
    prerequisite: 'Zuerst',
    overallStart: 'Empfohlener erster Schritt',
  },
  onboarding: {
    brand: 'Harmonia',
    progress: 'Schritt {{current}} von {{total}}',
    progressLabel: 'Fortschritt der Einrichtung',
    continue: 'Weiter',
    back: 'Zurück',
    finish: 'Mit dem Lernen beginnen',
    finishError:
      'Dein Start konnte nicht abgeschlossen werden. Versuche es erneut oder bestätige deine Anmeldung noch einmal. Deine Angaben bleiben hier erhalten.',
    loading: 'Dein Lernbereich wird vorbereitet …',
    loadError:
      'Deine gespeicherten Angaben konnten nicht geladen werden. Versuche es erneut oder starte nur für diese Sitzung.',
    retry: 'Erneut versuchen',
    temporary: 'Nur für diese Sitzung starten',
    temporaryHint:
      'Deine Angaben bleiben in dieser Sitzung erhalten. Nach dem Schließen sind sie nicht gespeichert.',
    saveError:
      'Deine letzten Angaben sind noch nicht gespeichert. Versuche es erneut; sie bleiben hier sichtbar.',
    saving: 'Deine Angaben werden gespeichert …',
    claim: 'Musiktheorie, die\u00a0klingt.',
    stageLabel: 'Tonleiter zum Ausprobieren',
    stageHint: 'Tippe eine Note an',
    stageNote: '{{note}} spielen',
    languageTitle: 'Musik beginnt mit dir.',
    languageBody: 'Wähle deine Sprache. Gleich probierst du deine erste Aufgabe aus.',
    languageDevice: 'Wie das Gerät',
    languageDeviceBody: 'Folgt der Sprache deines Geräts.',
    languageDeBody: 'Deutsche Tonnamen und Begriffe.',
    languageUsBody: 'Englisch mit amerikanischen Fachbegriffen.',
    languageUkBody: 'Englisch mit britischen Fachbegriffen.',
    goalTitle: 'Was möchtest du erreichen?',
    goalBody: 'Wähle, was dir heute am wichtigsten ist. Du kannst deine Angaben später ändern.',
    goal_hobby: 'Musik als Hobby',
    goal_hobbyBody: 'Musik besser verstehen und selbst ausprobieren.',
    goal_school: 'Schule oder Unterricht',
    goal_schoolBody: 'Grundlagen lernen und Aufgaben sicher lösen.',
    goal_exam: 'Aufnahmeprüfung',
    goal_examBody: 'Gezielt Wissen und Gehör vertiefen.',
    goal_ensemble: 'Chor oder Ensemble',
    goal_ensembleBody: 'Noten und musikalische Zusammenhänge besser verstehen.',
    experienceTitle: 'Wo stehst du gerade?',
    experienceBody: 'Es gibt keine falsche Selbsteinschätzung. Sie ersetzt keinen Einstufungstest.',
    experience_new: 'Ich fange gerade an',
    experience_newBody: 'Noch keine Vorkenntnisse nötig.',
    experience_basics: 'Einige Grundlagen kenne ich',
    experience_basicsBody: 'Ich habe schon Noten gelesen oder Musik gemacht.',
    experience_experienced: 'Ich bringe Erfahrung mit',
    experience_experiencedBody: 'Ich möchte Lücken finden und weiterlernen.',
    placementTitle: 'Deinen Startpunkt finden',
    placementBody:
      'Ein kurzer adaptiver Test findet deinen Einstieg. Möchtest du ihn nach der Einrichtung machen oder erst die Grundlagen ausprobieren?',
    placement_later: 'Erst die Grundlagen ausprobieren',
    placement_requested: 'Nach der Einrichtung einstufen',
    placementHint:
      'Du erreichst den Test jederzeit über Lernen und Profil. Dein Niveau ändert sich erst durch den Test.',
    dailyTitle: 'Eine kleine Gewohnheit',
    dailyBody: 'Wähle dein Tagesziel. Für gelöste Aufgaben bekommst du Erfahrungspunkte (XP).',
    dailyOption: '{{count}} XP am Tag',
    dailyHint: 'Das Ziel kannst du jederzeit an deinen Alltag anpassen.',
    remindersTitle: 'Lernen in deinem Rhythmus',
    remindersBody:
      'Du entscheidest, ob du später Lern-Erinnerungen möchtest. Der Wunsch allein aktiviert keine Benachrichtigungen.',
    reminderConsent: 'Lern-Erinnerungen vormerken',
    reminderHint:
      'Du kannst deine Einwilligung jederzeit im Profil widerrufen. Vor dem Aktivieren fragen wir gesondert nach der Berechtigung.',
    reminderTime: 'Bevorzugte Uhrzeit',
    timeOption: '{{time}} Uhr',
    miniTitle: 'Deine erste kleine Aufgabe',
    miniBody:
      'Lies die zwei $t(glossary:notehead_other) von links nach rechts. Höher im Bild bedeutet höherer Ton, tiefer bedeutet tieferer Ton. Du brauchst noch keine Tonnamen.',
    miniProgress: 'Eine Aufgabe zum Ausprobieren',
    miniProgressLabel: 'Fortschritt der Mini-Aufgabe',
    miniNext: 'Mein Startprofil wählen',
    audioStart: 'Klang starten',
    audioStop: 'Wiedergabe stoppen',
    audioHint: 'Tippe, um die beiden Töne zu hören. Die Aufgabe lässt sich auch ohne Ton lösen.',
    audioError:
      'Der Klang konnte nicht gestartet werden. Versuche es erneut oder löse die Aufgabe am Notenbild.',
    accountTitle: 'Dein Lernen bleibt deins.',
    accountBody:
      'Wähle einen Gaststart oder melde dich per E-Mail an. Deine bisherigen Antworten bleiben auf diesem Gerät erhalten.',
    account_guest: 'Als Gast lernen',
    account_guestBody: 'Ohne E-Mail-Adresse, mit lokal gespeichertem Fortschritt.',
    account_email: 'Mit E-Mail anmelden',
    account_emailBody: 'Ein Code bestätigt deine Adresse; ein neues Konto entsteht automatisch.',
    ageConfirmed: 'Ich bin mindestens 16 Jahre alt',
    localProgress:
      'Als Gast bleibt dein Lernfortschritt auf diesem Gerät. Mit einem Konto findest du ihn auch auf deinen anderen Geräten.',
    // Geschütztes Leerzeichen: Der Punkt bleibt am Zeilenende stehen.
    profileSummary: '{{goal}}\u00a0· {{experience}}',
    profileEdit: 'Lernziele anpassen',
    profileRestart: 'Einrichtung erneut ansehen',
    profileDaily: 'Tagesziel',
    profileReminder: 'Erinnerungswunsch',
    reminderOff: 'Aus',
    reminderOn: 'Vorgemerkt: {{time}} Uhr',
    profilePlacement: 'Einstufung',
    placementLater: 'Später entscheiden',
    placementRequested: 'Test gewünscht',
    profileAccount: 'Konto',
    guestLabel: 'Gast auf diesem Gerät',
    signedIn: 'Angemeldet: {{email}}',
    signedOut: 'Konto derzeit abgemeldet',
    accountOpen: 'Per E-Mail anmelden',
    learnPlacement:
      'Dein Einstufungswunsch ist gespeichert. Starte den Test über deinen Lernbereich.',
    editTitle: 'Deine Lernziele',
    editBody: 'Änderungen gelten sofort und werden auf diesem Gerät gespeichert.',
    done: 'Zurück zum Profil',
  },
  auth: {
    apple: 'Mit Apple anmelden',
    google: 'Mit Google anmelden',
    oauthError: 'Die Anmeldung wurde nicht abgeschlossen. Bitte starte sie erneut.',
    oauthWorking: 'Anmeldung wird sicher abgeschlossen …',

    title: 'Anmelden',
    email: 'E-Mail-Adresse',
    emailPlaceholder: 'name@beispiel.de',
    send: 'Code senden',
    sending: 'Code wird gesendet …',
    code: 'Sechsstelliger Code',
    verify: 'Adresse bestätigen',
    verifying: 'Code wird geprüft …',
    sent: 'Wenn die Adresse verwendet werden kann, findest du den Code in deinem Postfach. Prüfe auch den Spam-Ordner.',
    resend: 'Neuen Code senden',
    resendWait: 'Neuen Code in {{seconds}} Sekunden senden',
    changeEmail: 'Andere E-Mail-Adresse verwenden',
    invalidEmail: 'Gib eine vollständige E-Mail-Adresse ein.',
    invalidCode: 'Gib den sechsstelligen Code aus der E-Mail ein.',
    sendError:
      'Der Code konnte nicht gesendet werden. Prüfe deine Verbindung und versuche es erneut.',
    verifyError:
      'Der Code ist ungültig, abgelaufen oder konnte nicht geprüft werden. Prüfe ihn oder fordere einen neuen Code an.',
    unavailable:
      'Die E-Mail-Anmeldung ist hier noch nicht verfügbar. Du kannst als Gast lokal weiterlernen.',
    signedIn: 'Du bist mit {{email}} angemeldet.',
    signOut: 'Auf diesem Gerät abmelden',
    signOutError: 'Die Abmeldung konnte nicht abgeschlossen werden. Versuche es erneut.',
    sessionError: 'Deine Anmeldung konnte nicht geladen werden. Versuche es erneut.',
    privacy:
      'Mit „Code senden“ wird deine E-Mail-Adresse für die Anmeldung verwendet. Wir senden keinen Lern-Newsletter.',
    ageHint: 'Bestätige zuerst, dass du mindestens 16 Jahre alt bist.',
    back: 'Zurück zum Profil',
  },
  tabs: {
    learn: 'Lernen',
    practice: 'Üben',
    profile: 'Profil',
  },
  placeholder: 'Hier entsteht gerade etwas.',
  learn: {
    unavailable: 'Neue Lektionen werden vorbereitet. Du kannst schon frei üben.',
    exampleScale: 'Beispiel: C-Dur-Tonleiter in $t(glossary:notes.quarter_other)',
  },
  practice: {
    placed: 'Gesetzt: {{note}}',
    nothingPlaced: 'Noch keine Note gesetzt.',
    accidentals: '$t(glossary:accidental_other)',
    remove: 'Löschen',
    check: 'Prüfen',
    correctTitle: 'Richtig!',
    wrongTitle: 'Noch nicht ganz',
  },
  freePlay: {
    title: 'Frei spielen',
    entry: 'Jeder Ton, den du spielst, wird sofort zur Note.',
    start: 'Spiel etwas!',
    startTouch: 'Tippe auf eine Taste oder in die Notenlinien.',
    startPointer:
      'Klick auf eine Taste oder in die Notenlinien. Auf deiner Tastatur spielen A S D F G H J K eine Tonleiter.',
    more: 'Noch ein Ton, dann siehst du den Abstand.',
    first: 'Der erste Ton',
    repeated: 'Derselbe Ton noch einmal',
    renamed: 'Gleicher Klang, anderer Name',
    stepUp: 'Ein {{step}} nach oben',
    stepDown: 'Ein {{step}} nach unten',
    up: '{{interval}} nach oben',
    down: '{{interval}} nach unten',
    sameKey: 'Gleiche Taste wie {{note}}',
    listen: 'Anhören',
    stop: 'Stopp',
    clear: 'Von vorn',
    free: 'Platz für die nächste Note',
    toBass: 'Zum $t(glossary:bassClef_one) wechseln',
    toTreble: 'Zum $t(glossary:trebleClef_one) wechseln',
  },
  exercise: {
    ...choirExercise.de,
    ...partWritingExercise.de,
    ...levelThreeExercise.de,
    ...levelFourExercise.de,
    ...levelFiveExercise.de,
    type_SIGHT_SING: 'Vom Blatt singen',
    type_SING_INTERVAL: 'Intervall singen',
    type_PLAY_BACK: 'Melodie nachsingen',
    question_SIGHT_SING: 'Singe die notierte Tonhöhe.',
    staffLine: '{{ordinal}} $t(glossary:staffLine_one)',
    staffSpace: '{{ordinal}} $t(glossary:staffSpace_one)',
    question_staffPosition: 'Wo steht die Note?',
    question_natural: 'Wie heißt die zweite Note?',
    keyStepUp: 'Finde die Taste einen {{distance}} über der markierten Taste.',
    keyStepDown: 'Finde die Taste einen {{distance}} unter der markierten Taste.',
    staffPositionExplanation: 'Von unten gezählt steht die Note hier auf Position „{{answer}}“.',
    naturalExplanation:
      'Das Auflösungszeichen hebt das vorherige Versetzungszeichen auf. Die zweite Note heißt {{answer}}.',
    keyStepExplanation:
      'Die markierte Taste ist {{start}}. Der gefragte Schritt führt zu {{answer}}.',
    staffPositionHint: 'Zähle von unten. Achte darauf, ob eine Linie durch den Notenkopf geht.',
    naturalHint: 'Lies die Zeichen vor beiden Notenköpfen in ihrer Reihenfolge.',
    keyStepHint1: 'Beginne bei der markierten Taste und prüfe die gefragte Richtung.',
    keyStepHint2:
      'Ein Ganzton umfasst zwei Halbtonschritte. Zähle auch die schwarzen Tasten; die Ausgangstaste zählt nicht mit.',
    keyStepHint2_semitone:
      'Ein Halbton führt zur unmittelbar benachbarten Taste, ob schwarz oder weiß. Die Ausgangstaste zählt nicht mit.',
    keyStepDescription: 'Die Ausgangstaste {{start}} ist markiert.',
    staffOffset_one:
      'Der Abstand von der untersten Linie zur Mitte des Notenkopfs beträgt {{count}} Notenschritt.',
    staffOffset_other:
      'Der Abstand von der untersten Linie zur Mitte des Notenkopfs beträgt {{count}} Notenschritte.',
    staffPositionDescription: '$t(glossary:trebleClef_one_cap). {{offset}}',
    naturalDescription:
      '$t(glossary:trebleClef_one_cap). Beide Notenköpfe stehen auf derselben Höhe. {{offset}} Die erste Note trägt das Vorzeichen „{{sign}}“, die zweite ein $t(glossary:natural_one).',
    auralStrategy:
      'Singe den ersten Ton innerlich nach und dann den zweiten. Vergleiche den Sprung mit den Klangbeispielen der Karten dieser Lektion.',
    chordListeningStrategy:
      'Höre die Töne einzeln nach. Vergleiche den Abstand vom Grundton zur Terz mit den Beispielen dieser Lektion.',
    perfectStrategy:
      'Bestimme zuerst die Intervallnummer. Zähle dann alle Tastenschritte und prüfe den Abstand anhand der Beispiele dieser Lektion.',
    thirdStrategy:
      'Zähle die Tastenschritte vom unteren zum oberen Ton. Achte auf E–F und H–C. Der Abstand zwischen diesen weißen Tasten ist ein $t(glossary:semitone_one).',
    barlineStrategy: 'Vergleiche Anzahl und Dicke der Striche und achte auf Punkte.',
    question_SING_INTERVAL: 'Höre den Ausgangston und singe von dort eine {{interval}} aufwärts.',
    question_PLAY_BACK: 'Höre die kurze Melodie und singe ihre drei Töne nacheinander nach.',
    voiceExplanation:
      'Zieltöne: {{notes}}. Zulässige Abweichung je Ton: ±{{tolerance}} Cent; die Oktavlage ist frei wählbar, wenn alle Töne gleich verschoben sind.',
    voiceOctaveShift:
      'Richtig – du hast in einer anderen Oktavlage gesungen, das zählt. Zieltöne: {{notes}}. Zulässige Abweichung: ±{{tolerance}} Cent.',
    voiceDeviation: 'Gemessene Abweichung: {{deviations}} Cent.',
    voiceHint1_SIGHT_SING:
      'Bestimme zuerst den Namen der notierten Note und summe sie leise, bevor du sie aufnimmst.',
    voiceHint2_SIGHT_SING:
      'Der Hilfeton zeigt dir die richtige Tonhöhe; halte deinen Ton dann etwa eine Sekunde ruhig.',
    voiceHint1_SING_INTERVAL:
      'Höre den Ausgangston und summe ihn mit. Die Zahl im $t(glossary:interval_one)-Namen sagt, wie viele Tonnamen du nach oben zählst.',
    voiceHint2_SING_INTERVAL:
      'Zähle die $t(glossary:semitone_other) zwischen Ausgangs- und Zielton und singe den Zielton ruhig und gehalten.',
    voiceHint1_PLAY_BACK:
      'Höre die Melodie noch einmal und achte darauf, ob die Töne steigen oder fallen.',
    voiceHint2_PLAY_BACK:
      'Singe die drei Töne einzeln, übernimm jeden Ton und lasse dazwischen eine kurze Pause.',
    solutionImage: 'L\u00f6sungsbild',
    sourceReplay: 'Quellenbeispiel anh\u00f6ren',
    keyReplay:
      'Beispiel: $t(glossary:scale_one) in $t(glossary:major) oder natürlichem $t(glossary:minor)',
    listeningCell: 'Baustein {{count}}',
    'contextQuestion_crossbar-duration':
      'Wie viele Viertelnotenwerte dauert der erste Ton über den Taktstrich hinweg?',
    'contextHint1_crossbar-duration':
      'Folge dem Haltebogen in den nächsten Takt. Die Stille vor dem ersten Ton zählt nicht zur Klangdauer.',
    'contextHint2_crossbar-duration':
      'Addiere den letzten Notenwert des ersten Takts und den gebundenen Anfang des zweiten.',
    'contextExplain_crossbar-duration':
      'Die Taktgrenze unterbricht die Bindung nicht. Es gibt nur einen Einsatz; beide Notenwerte werden zu einer Klangdauer addiert.',
    'contextQuestion_jazz-roots':
      'Welchen sozialen Zusammenhang dokumentiert dieses fiktive Jazz-Lehrdossier?',
    'contextHint1_jazz-roots':
      'Suche, ob die Quelle lokales Musizieren, einen Ortswechsel oder die Herstellung einer Aufnahme beschreibt.',
    'contextHint2_jazz-roots':
      'Gemeinschaft, Migration und Aufnahmegeschäft sind verschiedene Ebenen. Keine dieser Quellen beweist allein einen ersten Ursprung.',
    'contextExplain_jazz-roots':
      'Die Zuordnung bleibt bei der ausdrücklich beschriebenen sozialen Tätigkeit. Afroamerikanische musikalische Praxis, Migration und Medienwirtschaft wirken zusammen, sind aber nicht austauschbar.',
    contextSocial_neighbourhood:
      'Fiktiver Quartiersbericht, {{year}}: Afroamerikanische Musiker organisieren lokale Auftritte und tauschen musikalische Ideen in ihrer Gemeinschaft aus.',
    contextSocial_migration:
      'Fiktiver Reisebericht, {{year}}: Musiker ziehen vom Süden der USA in eine nördliche Stadt und bauen dort neue musikalische Netzwerke auf.',
    'contextSocial_recording-business':
      'Fiktive Studioakte, {{year}}: Eine Firma engagiert Musiker, produziert eine Schallplattenaufnahme und vertreibt sie kommerziell.',
    contextSocialOption_neighbourhood: 'Lokales Gemeinschaftsleben und musikalischer Austausch',
    contextSocialOption_migration: 'Migration und neue musikalische Netzwerke',
    'contextSocialOption_recording-business': 'Kommerzielle Aufnahmeproduktion und Verbreitung',
    listeningSubdivision: 'Je Grundschlag {{count}} gleich lange Unterteilungen',
    listeningPosition: 'Ton {{count}} wurde verändert',
    listeningMajorScale: 'Durtonleiter',
    listeningMinorScale: 'Natürliches Moll',
    question_CHORD_DIATONIC:
      'Baue den leitereigenen Dreiklang auf Stufe {{degree}} in {{key}} in $t(glossary:rootPosition) und enger Lage. Vorgegebener $t(glossary:bassNote_one): {{bass}}.',
    question_CHORD_DIATONIC_minor:
      'Baue den leitereigenen Dreiklang auf Stufe {{degree}} in {{key}} in $t(glossary:rootPosition) und enger Lage. Verwende natürliches Moll; vorgegebener $t(glossary:bassNote_one): {{bass}}.',
    'question_listening_rhythm-choice-dotted':
      'Welches vollständige Notenbild passt zum gehörten punktierten Rhythmus?',
    'question_listening_pulse-subdivision':
      'Wie viele gleich lange Unterteilungen bilden einen Grundschlag? Zähle den höheren Anfangston als ersten Teil mit.',
    'question_listening_rhythm-completion':
      'Höre den ganzen Takt. Welcher Baustein ergänzt die fehlende vierte Viertel-Zählzeit des Notengerüsts?',
    'question_listening_scale-mode':
      'Höre die aufsteigende Tonfolge vom Grundton bis zur Oktave. Ist sie Dur oder natürliches Moll?',
    'question_listening_melodic-memory':
      'Höre A und B. Welcher der vier Töne hat sich im zweiten Beispiel verändert?',
    'listeningExplanation_rhythm-choice-dotted':
      'Verglichen werden tatsächliche Einsätze, Pausen und Dauern einschließlich der Punktierung. Antwort: {{answer}}.',
    'listeningExplanation_pulse-subdivision':
      'Der höhere Ton markiert jeden Grundschlaganfang. Die gleich langen Unterteilungen bis zum nächsten Anfang bilden die Gruppe. Antwort: {{answer}}. Eine gehörte Gruppe allein bestimmt noch keine Taktart.',
    'listeningExplanation_rhythm-completion':
      'Die ersten drei Zählzeiten stimmen mit dem Gerüst überein. Der letzte Baustein wird mit dem tatsächlichen Klang der vierten Zählzeit verglichen. Antwort: {{answer}}.',
    'listeningExplanation_scale-mode':
      'Die Tonabstände werden vom ersten Ton aus verglichen. Dur und natürliches Moll unterscheiden sich besonders an Stufe 3, 6 und 7. Antwort: {{answer}}.',
    'listeningExplanation_melodic-memory':
      'Beide Quellen enthalten vier gleich lange Töne; genau eine klingende Tonhöhe ist an ihrer Position anders. Antwort: {{answer}}.',
    listeningOutline:
      'Gerüst: Die vierte Zählzeit fehlt. Die Auswahl enthält jeweils einen Viertelnotenwert.',
    contextEvent: 'Takt {{measure}}, Ereignis {{index}}: {{duration}}. {{positions}}',
    contextPosition:
      'Notenkopf {{index}}, {{steps}} Stammtonschritte von der untersten Linie; sichtbares Zeichen: {{sign}}.',
    contextSign_none: 'kein Zeichen',
    contextSign_sharp: 'Kreuz',
    contextSign_flat: 'b',
    contextSign_natural: 'Auflösungszeichen',
    contextSign_doubleSharp: 'Doppelkreuz',
    contextSign_doubleFlat: 'Doppel-b',
    contextResult: '{{explanation}} Antwort: {{answer}}.',
    contextFraction: '{{fraction}} × Viertelnotenwert',
    contextDegree: 'Stufe {{count}}',
    contextPattern: 'Halbtonschritte: {{pattern}}',
    contextYes: 'Ja',
    contextNo: 'Nein',
    contextRole_root: 'Grundton',
    contextRoleArticle_root: 'der Grundton',
    contextRoleArticle_third: 'die Terz',
    contextRoleArticle_fifth: 'die Quinte',
    contextRole_third: 'Terz',
    contextRole_fifth: 'Quinte',
    contextScore: 'Notierte Quelle',
    contextKey: 'Tonart: {{key}}',
    // M5 N-D3: Stufe-3-Quellen mit Platzhaltern.
    'contextExplain_mode-identify':
      'Die Tonleiter über {{tonic}} hat die Schrittfolge {{pattern}} Halbtöne. Genau diese Folge hat der gesuchte Modus.',
    contextKeyPair: 'Tonarten: {{key}} und {{second}}',
    'contextQuestion_common-chord':
      'Welcher Dreiklang ist sowohl in {{key}} als auch in {{second}} leitereigen?',
    'contextExplain_common-chord':
      'Der gesuchte Dreiklang besteht nur aus Tönen, die in {{key}} und in {{second}} vorkommen. Er kann deshalb in beiden Tonarten eine Stufe tragen. Die anderen Optionen enthalten einen Ton, der nur zu einer der beiden Tonarten gehört.',
    'contextExplain_leading-tone-target':
      '{{altered}} gehört nicht zu C-Dur und führt einen Halbton aufwärts zum folgenden Ton. Das ist ein Hinweis auf eine mögliche neue Tonika; erst Kadenz und weiterer Verlauf können sie bestätigen.',
    'contextExplain_period-ending':
      'Die erste Phrase endet auf {{end1}}, die zweite auf {{end2}}. Im einfachen periodischen Modell endet der Vordersatz offen und der Nachsatz geschlossen; ein Werk kann davon abweichen.',
    // M5 N-D4: Stufe-4-Quellen mit Platzhaltern.
    'contextQuestion_simultaneous-note':
      'Welcher Ton der Oberstimme setzt gleichzeitig mit Ton {{target}} der Unterstimme ein?',
    'contextExplain_simultaneous-note':
      'Ton {{target}} der Unterstimme beginnt auf Zählzeit {{beat}}. Auf derselben Zählzeit setzt in der Oberstimme {{upper}} ein.',
    contextVoiceUpper: 'Oberstimme, {{event}}',
    contextVoiceLower: 'Unterstimme, {{event}}',
    'contextExplain_chord-extension':
      'Grundton {{root}}, große Terz und kleine Septime bilden den Dominantseptakkord. Der hinzugefügte oder veränderte Ton ist {{added}}; sein Abstand zum Grundton gibt die Bezeichnung.',
    'contextQuestion_secondary-dominant':
      'Die Folge steht in {{key}}. Auf welche Stufe richtet sich der mittlere Akkord als Zwischendominante?',
    'contextExplain_secondary-dominant':
      'Der mittlere Akkord ist ein Dominantseptakkord über {{dominant}}. Eine Quinte tiefer liegt {{target}}, der Grundton der Stufe {{roman}} in {{key}}. Darum heißt er V⁷/{{roman}}.',
    contextOption_secondary: 'V⁷/{{target}}',
    'contextExplain_common-tone':
      '{{tone}} steht in beiden Akkorden. In einer einfachen Verbindung bleibt dieser Ton in derselben Stimme liegen, die anderen Stimmen gehen auf kurzem Weg weiter.',
    'contextQuestion_sonata-key-plan':
      'Ein Sonatensatz steht in {{key}}. In welcher Tonart steht im verbreiteten Modell der Seitensatz der Exposition?',
    'contextExplain_sonata-key-plan':
      'Die Haupttonart ist {{key}}. Im verbreiteten Modell steht der Seitensatz in Dur in der Dominanttonart und in Moll in der parallelen Durtonart, hier also in {{answerKey}}. Einzelne Werke weichen davon ab.',
    contextSonata_themes:
      'Sonatensatz in {{key}}. Ein Abschnitt bringt das Hauptthema in {{first}} und den Seitensatz in {{second}}.',
    contextSonata_motifs:
      'Sonatensatz in {{key}}. Ein Abschnitt verarbeitet Motive aus den Themen nacheinander in {{keys}}.',
    contextPartials: 'Idealisierte Teiltöne {{lower}} und {{upper}} über derselben Grundfrequenz',
    'contextExplain_partial-interval':
      'Teilton {{upper}} schwingt {{upper}}-mal, Teilton {{lower}} {{lower}}-mal so schnell wie die Grundfrequenz. Ihr Frequenzverhältnis {{ratio}} gehört zum gesuchten Intervall.',
    'contextExplain_partial-interval_reduced':
      'Teilton {{upper}} schwingt {{upper}}-mal, Teilton {{lower}} {{lower}}-mal so schnell wie die Grundfrequenz. Ihr Frequenzverhältnis {{upper}}:{{lower}} ist gekürzt {{ratio}} und gehört zum gesuchten Intervall.',
    'contextExplain_partial-interval_fundamental':
      'Teilton {{upper}} schwingt {{upper}}-mal so schnell wie die Grundfrequenz; Teilton 1 ist die Grundfrequenz selbst. Ihr Frequenzverhältnis {{ratio}} gehört zum gesuchten Intervall.',
    contextFrequency: 'Unterer Ton: {{base}} Hz',
    'contextQuestion_tuning-frequency':
      'Welche Frequenz hat die reine Quinte (3:2) über {{base}} Hz?',
    'contextQuestion_tuning-frequency_equal':
      'Welche Frequenz hat die gleichstufige Quinte über {{base}} Hz?',
    'contextExplain_tuning-frequency':
      'Die reine Quinte über {{base}} Hz liegt bei {{base}} · 3/2 = {{pure}} Hz. Die gleichstufige Quinte ist mit {{base}} · 2^(7/12) ≈ {{equal}} Hz etwas kleiner.',
    contextOption_hertz: '{{value}} Hz',
    contextProgression: 'Akkordfolge in {{key}}: {{chords}}',
    contextProduction_edge: 'an einer Anblaskante',
    contextProduction_reed: 'mit einem Rohrblatt',
    contextProduction_lips: 'durch schwingende Lippen im Mundstück',
    contextProduction_struck: 'durch Anschlagen',
    contextProduction_string: 'an schwingenden Saiten',
    'contextInstrument_metal-flute':
      'Querflöte aus Metall: Man bläst über das Mundloch gegen eine Kante.',
    contextInstrument_saxophone: 'Saxophon aus Messing: Ein Rohrblatt am Mundstück schwingt.',
    contextInstrument_horn: 'Horn aus Messing: Die Lippen schwingen im trichterförmigen Mundstück.',
    contextInstrument_xylophone:
      'Xylophon mit Platten aus Holz: Die Platten werden mit Schlägeln angeschlagen.',
    'contextInstrument_double-bass-pizzicato':
      'Kontrabass im Jazz: Die Saiten werden mit den Fingern gezupft statt gestrichen.',
    contextInstrument_timpani:
      'Pauke: Ein gespanntes Fell über einem Kupferkessel wird mit Schlägeln angeschlagen.',
    'contextQuestion_diatonic-seventh': 'Auf welcher Stufe von {{key}} steht dieser Vierklang?',
    'contextHint1_diatonic-seventh':
      'Bestimme zuerst den Grundton, also den tiefsten Ton des Vierklangs in $t(glossary:rootPosition).',
    'contextHint2_diatonic-seventh':
      'Zähle vom Grundton der Tonart aufwärts. In Dur stehen auf I und IV große Septakkorde, auf ii, iii und vi Mollseptakkorde, auf V ein Dominantseptakkord und auf vii ein halbverminderter Septakkord.',
    'contextExplain_diatonic-seventh':
      'Der Grundton liegt auf der {{degree}}. Stufe von {{key}}; der leitereigene Vierklang dort ist {{roman}}.',
    'contextQuestion_instrument-family': 'Zu welcher Orchesterfamilie gehört dieses Instrument?',
    'contextHint1_instrument-family': 'Achte darauf, wie der Ton entsteht, nicht auf das Material.',
    'contextHint2_instrument-family':
      'Anblaskante oder Rohrblatt: Holzbläser. Schwingende Lippen im Mundstück: Blechbläser. Anschlagen: Schlaginstrumente. Gestrichene oder gezupfte Saiten: Streicher.',
    'contextExplain_instrument-family':
      'Der Ton entsteht {{production}}. Danach richtet sich die Familie, nicht nach dem Material.',
    'contextQuestion_two-five-one': 'Welcher Akkord fehlt in dieser II–V–I-Folge?',
    'contextHint1_two-five-one': 'Bestimme die Stufen II, V und I von {{key}}.',
    'contextHint2_two-five-one':
      'In Dur ist II ein Mollseptakkord (m7), V ein Dominantseptakkord (7) und I ein großer Septakkord (maj7).',
    'contextExplain_two-five-one': 'In {{key}} lautet die vollständige Folge {{full}}.',
    'contextQuestion_guide-tone':
      'Die Septime von {{first}} geht einen $t(glossary:semitone_one) abwärts. Zu welchem Ton von {{second}} führt sie?',
    'contextQuestion_guide-tone_held':
      'Welcher Ton von {{first}} kann liegen bleiben, weil er auch zu {{second}} gehört und dort die Septime ist?',
    'contextHint1_guide-tone': 'Schreibe die vier Töne beider Akkorde auf.',
    'contextHint2_guide-tone':
      'Zwischen II und V geht die Septime abwärts zur Terz des nächsten Akkords; die Terz bleibt liegen und wird zur Septime.',
    'contextExplain_guide-tone':
      'Die Septime von {{first}} geht abwärts zu {{tone}}, der Terz von {{second}}.',
    'contextExplain_guide-tone_held':
      '{{tone}} ist die Terz von {{first}} und die Septime von {{second}}; dieser Ton bleibt liegen.',
    'contextQuestion_system-note':
      'Welcher Ton im oberen $t(glossary:staff_one) setzt gleichzeitig mit dem {{target}}. Ton im unteren $t(glossary:staff_one) ein?',
    'contextHint1_system-note':
      'Die $t(glossary:staff_other) einer $t(glossary:system_one) werden gleichzeitig gelesen. Bestimme die Zählzeit des Zieltons im unteren $t(glossary:staff_one).',
    'contextHint2_system-note': 'Suche oben den Ton, der auf derselben Zählzeit beginnt.',
    'contextExplain_system-note':
      'Der Zielton beginnt auf Zählzeit {{beat}}. Im oberen $t(glossary:staff_one) beginnt dort {{upper}}.',
    'contextQuestion_syncopation-stress':
      'Über welche betonte Stelle wird ein Ton gehalten, der nach dem Schlag beginnt?',
    'contextHint1_syncopation-stress': 'Suche Töne, die zwischen zwei Schlägen beginnen.',
    'contextHint2_syncopation-stress':
      'Folge dem $t(glossary:tie): Endet der Ton erst nach Zählzeit 3 oder nach dem $t(glossary:barline_one)?',
    'contextExplain_syncopation-stress_beat3':
      'Der Ton auf {{onset}} in $t(glossary:measure_one) {{measure}} ist über die betonte dritte Zählzeit gebunden: eine $t(glossary:syncopation_one).',
    'contextExplain_syncopation-stress_barline':
      'Der Ton auf {{onset}} in $t(glossary:measure_one) {{measure}} ist über den $t(glossary:barline_one) gebunden: eine $t(glossary:syncopation_one).',
    'contextExplain_syncopation-stress_none':
      'Jeder Ton, der nach dem Schlag beginnt, endet vor dem nächsten Schwerpunkt. Hier gibt es keine $t(glossary:syncopation_one).',
    'contextOption_stress-beat3': 'Über die dritte Zählzeit',
    'contextOption_stress-barline': 'Über den $t(glossary:barline_one)',
    'contextOption_stress-none': 'Über keine betonte Stelle',
    contextQuestion_hemiola:
      'Wie sind die sechs Schläge dieser beiden 3/4-$t(glossary:measure_other) gruppiert?',
    contextHint1_hemiola:
      'Achte auf die Toneinsätze, nicht nur auf die $t(glossary:barline_other).',
    contextHint2_hemiola:
      'Drei gleich lange Töne über beide $t(glossary:measure_other), einer davon über den $t(glossary:barline_one) gebunden, ergeben drei Zweiergruppen.',
    contextExplain_hemiola:
      'Jeder $t(glossary:measure_one) beginnt mit einem neuen Ton, und kein Ton reicht über den $t(glossary:barline_one): zwei Dreiergruppen wie notiert.',
    contextExplain_hemiola_hemiola:
      'Die Töne beginnen auf den Schlägen 1, 3 und 5 und dauern je zwei Schläge; einer ist über den $t(glossary:barline_one) gebunden. So entstehen drei Zweiergruppen, eine Hemiole.',
    'contextOption_grouping-3-3': 'Zwei Dreiergruppen (3+3)',
    'contextOption_grouping-2-2-2': 'Drei Zweiergruppen (2+2+2), Hemiole',
    'contextQuestion_chord-doubling':
      'Welcher Akkordton ist in diesem vierstimmigen Akkord verdoppelt?',
    'contextHint1_chord-doubling': 'Bestimme den Akkord vom Bass aus.',
    'contextHint2_chord-doubling':
      'Zähle, welcher Tonname zweimal vorkommt, auch in verschiedenen Oktaven.',
    'contextExplain_chord-doubling':
      'Der Akkord ist ein {{chord}}. {{tone}} kommt zweimal vor. Verdoppelt ist also {{role}}.',
    'contextQuestion_voice-range': 'Welche Stimme liegt außerhalb ihres Umfangs?',
    'contextHint1_voice-range':
      'Sopran und Alt stehen im oberen, Tenor und Bass im unteren $t(glossary:staff_one); der höhere Ton gehört jeweils zur oberen Stimme.',
    'contextHint2_voice-range':
      'Umfänge dieser Stufe: Sopran {{soprano}}, Alt {{alto}}, Tenor {{tenor}}, Bass {{bass}}.',
    'contextExplain_voice-range':
      '{{voice}}: {{pitch}} liegt außerhalb des Umfangs {{low}} bis {{high}}. Die anderen Stimmen liegen innerhalb ihres Umfangs.',
    'contextQuestion_modulation-confirm':
      'Bestätigt eine Kadenz eine neue $t(glossary:tonicFunction), oder kehrt die Folge nach {{key}} zurück?',
    'contextHint1_modulation-confirm':
      'Suche die $t(glossary:secondaryDominant_one): einen Dominantseptakkord, der nicht V⁷ von {{key}} ist.',
    'contextHint2_modulation-confirm':
      'Prüfe die letzten beiden Akkorde: Auf welcher $t(glossary:tonicFunction) endet die Kadenz V⁷–I?',
    'contextExplain_modulation-confirm_modulation':
      'Die Folge endet mit V⁷–I in {{final}}. Diese Kadenz bestätigt {{final}} als neue Tonart: eine Modulation.',
    'contextExplain_modulation-confirm_tonicization':
      'Die Folge kehrt mit V⁷–I nach {{key}} zurück. Die $t(glossary:secondaryDominant_one) hat einen Akkord nur kurz hervorgehoben: eine $t(glossary:tonicization).',
    'contextOption_tonal-modulation':
      'Modulation: Eine Kadenz bestätigt die neue $t(glossary:tonicFunction)',
    'contextOption_tonal-tonicization':
      '$t(glossary:tonicization): Die Folge kehrt in die Ausgangstonart zurück',
    contextDossier:
      'Fiktives europäisches Lehrdossier: Werkjahr {{year}}. Genanntes Merkmal: {{feature}}.',
    contextDocument:
      'Fiktive Quelle im Jahr {{year}}: {{medium}}. Gefragt ist nur, was dieses Medium dokumentiert.',
    'contextComparison_same-event':
      'Zwei Berichte datieren dieselbe Aufführung auf {{year}} beziehungsweise {{secondYear}}. Über ihre Abhängigkeit ist nichts bekannt.',
    'contextComparison_same-event_agree':
      'Zwei Berichte datieren dieselbe Aufführung übereinstimmend auf {{year}}. Über ihre Abhängigkeit ist nichts bekannt.',
    'contextComparison_work-recording':
      'Quelle A nennt das Werkjahr {{year}}. Quelle B nennt das Aufnahmedatum {{secondYear}}.',
    'contextComparison_advertised-performed':
      'Ein Programm aus dem Jahr {{year}} kündigt eine Besetzung an. Ein Aufführungsbericht aus dem Jahr {{secondYear}} beschreibt die tatsächlich aufgetretene Besetzung derselben Veranstaltung.',
    contextFeature_monophony: '$t(glossary:monophony) im Gesang',
    contextFeature_imitation: '$t(glossary:imitation) in vokaler $t(glossary:polyphony)',
    contextFeature_continuo: '$t(glossary:continuo)',
    contextFeature_phrases: 'regelmäßige Periodenbildung',
    contextFeature_chromaticism: 'erweiterte $t(glossary:chromaticism)',
    contextFeature_electronics: 'elektronische Klangerzeugung',
    // ADR 0092: weitere Merkmale der Lehrdossiers.
    'contextFeature_secular-song': 'einstimmiges weltliches Lied',
    'contextFeature_chant-polyphony': 'Mehrstimmigkeit über einer Choralmelodie',
    'contextFeature_part-song': 'mehrstimmiges weltliches Lied',
    'contextFeature_mass-setting': 'mehrstimmige Vertonung der Messe',
    contextFeature_opera: 'Oper mit Rezitativ und Arie',
    'contextFeature_dance-suite': 'Suite aus stilisierten Tänzen',
    'contextFeature_string-quartet': 'Streichquartett in vier Sätzen',
    'contextFeature_public-symphony': 'Sinfonie für ein öffentliches Konzert',
    'contextFeature_character-piece': 'kurzes Charakterstück für Klavier',
    'contextFeature_programme-music': 'Orchesterwerk mit außermusikalischem Programm',
    'contextFeature_twelve-tone': 'Zwölftontechnik',
    'contextFeature_instruments-tape': 'Zusammenspiel von Instrumenten und Tonband',
    contextMedium_recording: '$t(glossary:recording_one)',
    contextMedium_programme: '$t(glossary:programmeSource_one)',
    contextMedium_report: '$t(glossary:report_one)',
    contextMedium_broadcast: '$t(glossary:broadcast_one)',
    contextMedium_stream: '$t(glossary:stream_one)',
    'contextOption_recorded-performance': 'Dokumentierter Klang einer aufgenommenen Aufführung',
    'contextOption_advertised-event': 'Angekündigtes Ereignis; tatsächliche Ausführung noch offen',
    'contextOption_reported-view': 'Überlieferte Sicht des Berichtsverfassers',
    'contextOption_mediated-distribution': 'Verbreitung über einen Medienkanal',
    'contextOption_invented-origin': 'Beweis für den allerersten Ursprung des Musikstils',
    'contextOption_universal-style': 'Beweis für alle Musiker und Werke dieser Tradition',
    'contextOption_different-date-roles':
      'Werkentstehung und Aufnahme datieren unterschiedliche Ereignisse',
    'contextOption_intention-performance':
      'Ankündigung und tatsächliche Aufführung sind verschiedene Aussagen',
    'contextOption_unresolved-conflict': 'Ungelöster Widerspruch; weitere Belege nötig',
    'contextOption_agreement-not-proof': 'Übereinstimmung; Unabhängigkeit noch nicht bewiesen',
    type_CONTEXT_CHOICE: 'Musikalische Zusammenhänge',
    question_CONTEXT_CHOICE: 'Prüfe die gezeigte Quelle.',
    'contextQuestion_accidental-scope':
      'Wie heißt Ton {{target}} einschließlich Oktavlage? Beachte Taktgrenze, Auflösungszeichen und Lage.',
    'contextHint1_accidental-scope':
      'Ein Versetzungszeichen gilt im Takt für denselben Stammton in derselben Oktavlage.',
    'contextHint2_accidental-scope':
      'Am Taktstrich gilt wieder die Vorzeichnung. Ein Auflösungszeichen hebt die zuvor geltende Veränderung auf.',
    'contextExplain_accidental-scope':
      'Die tatsächliche Schreibweise des gefragten Tons berücksichtigt den Zustand in seinem Takt und seiner Oktavlage.',
    'contextQuestion_signature-note':
      'Wie heißt der notierte Ton einschließlich Oktavlage? Beachte die $t(glossary:keySignature_one) am Anfang.',
    'contextHint1_signature-note':
      'Lies zuerst die $t(glossary:keySignature_one): Für welche Stammtöne steht dort ein Zeichen?',
    'contextHint2_signature-note':
      'Die Zeichen am Anfang gelten für ihren Stammton in jeder Oktavlage, auch wenn direkt vor der Note nichts steht.',
    'contextExplain_signature-note':
      'In der $t(glossary:keySignature_one) steht: {{signature}}. Das gilt in jeder Oktavlage. Deshalb ist {{note}} gemeint, obwohl direkt vor der Note kein Zeichen steht.',
    'contextExplain_signature-note_natural':
      'In der $t(glossary:keySignature_one) steht: {{signature}}. Der Stammton dieser Note kommt dort nicht vor. Deshalb bleibt er unverändert: {{note}}.',
    'contextExplain_signature-note_empty':
      'Die $t(glossary:keySignature_one) enthält keine Zeichen. Deshalb bleibt der Stammton unverändert: {{note}}.',
    contextSignature: '$t(glossary:keySignature_one): {{signature}}.',
    contextSignatureEmpty: 'ohne Zeichen',
    'contextQuestion_enharmonic-spelling':
      'Welche andere Schreibweise klingt auf dem gleichstufigen Klavier wie der notierte Ton?',
    'contextHint1_enharmonic-spelling': 'Vergleiche klingende Tasten, nicht nur Buchstaben.',
    'contextHint2_enharmonic-spelling':
      'Cis und Des teilen eine Taste. Eis ist die F-Taste; His erreicht die nächste C-Taste.',
    'contextExplain_enharmonic-spelling':
      'Enharmonische Schreibweisen behalten die klingende Taste, ändern aber den geschriebenen Stammton. Die Oktavzahl kann dabei wechseln.',
    'contextQuestion_dotted-duration':
      'Wie viele Viertelnotenwerte dauert die erste punktierte Note?',
    'contextHint1_dotted-duration': 'Ein Punkt ergänzt die Hälfte des ursprünglichen Werts.',
    'contextHint2_dotted-duration':
      'Punktierte Achtel = Achtel + Sechzehntel; punktierte Viertel = Viertel + Achtel.',
    'contextExplain_dotted-duration':
      'Der erste Punkt multipliziert den ursprünglichen Wert mit 3/2. Die angehängten Pausen ändern die Dauer dieser Note nicht.',
    'contextQuestion_tied-duration':
      'Wie viele Viertelnotenwerte dauert der erste Ton einschließlich aller seiner Haltebögen?',
    'contextHint1_tied-duration':
      'Ein Haltebogen verbindet gleiche Tonhöhen zu einem durchgehenden Klang.',
    'contextHint2_tied-duration':
      'Addiere nur die gebundenen Notenwerte. Pausen gehören nicht dazu; am Taktstrich endet die Bindung nicht.',
    'contextExplain_tied-duration':
      'Die geprüfte Bindungskette zählt als ein Einsatz. Ihre ununterbrochene Dauer ist die Summe der gebundenen Werte, auch über einen Taktstrich.',
    contextQuestion_syncopation:
      'Beginnt hier ein Ton zwischen Viertel-Grundschlägen und reicht über den nächsten Grundschlag?',
    contextHint1_syncopation: 'Suche einen Einsatz zwischen zwei Grundschlägen.',
    contextHint2_syncopation:
      'Eine Achtel auf der zweiten Hälfte allein reicht nicht: Ihr Klang muss die nächste Zählzeit überbrücken.',
    contextSyncopationCrossed:
      'Der auf {{onset}} beginnende Ton klingt über Schlag {{beat}} hinaus.',
    contextSyncopationEnded: 'Der Einsatz auf {{onset}} klingt nicht über Schlag {{beat}} hinaus.',
    contextSyncopationOnBeat: 'Alle Töne setzen auf einem Grundschlag ein.',
    contextExplain_syncopation:
      'Diese Einstiegsfrage prüft genau die Überbrückung eines Viertel-Grundschlags durch einen zuvor zwischen den Schlägen begonnenen Ton.',
    'contextQuestion_triplet-duration':
      'Wie viele Viertelnotenwerte dauern die ersten drei Achtel unter der Triolenzahl 3 zusammen?',
    'contextHint1_triplet-duration':
      'Eine Achteltriole enthält drei gleich lange Achtel in der Zeit von zwei gewöhnlichen Achteln.',
    'contextHint2_triplet-duration':
      'Jede Triolenachtel ist 1/3 einer Viertel. Addiere alle drei, nicht die folgende Note.',
    'contextExplain_triplet-duration':
      'Das Verhältnis 3:2 verkürzt jede Achtel auf zwei Drittel ihres gewöhnlichen Werts. Drei davon ergeben genau einen Viertelnotenwert.',
    'contextQuestion_interval-inversion':
      'Welches Intervall entsteht, wenn du das notierte einfache Intervall durch Oktavversetzung umkehrst?',
    'contextHint1_interval-inversion': 'Die beiden Intervallnummern ergänzen sich zu 9.',
    'contextHint2_interval-inversion':
      'Rein bleibt rein; klein wird groß; übermäßig wird vermindert und umgekehrt.',
    'contextExplain_interval-inversion':
      'Die Umkehrung ergänzt die Nummer zu 9. Reine Intervalle bleiben rein; sonst wechselt die Qualität: groß und klein, übermäßig und vermindert tauschen. Prime und Oktave sind der Randfall dieses Modells.',
    'contextQuestion_interval-reduction':
      'Welches einfache Intervall entspricht dem notierten Abstand nach Wegnahme ganzer Oktaven?',
    'contextHint1_interval-reduction': 'Eine zusätzliche Oktave erhöht die Intervallnummer um 7.',
    'contextHint2_interval-reduction':
      'Eine None entspricht einer Sekunde, eine Dezime einer Terz. Die Qualität bleibt erhalten.',
    'contextExplain_interval-reduction':
      'Ziehe bei zusammengesetzten Intervallen jeweils 7 von der Nummer ab. Die Qualität bleibt; reduziere nur bis zur einfachen Oktave.',
    'contextQuestion_scale-pattern':
      'Welche Halbtonfolge beschreibt die sieben Schritte der gezeigten aufsteigenden Tonleiter?',
    'contextHint1_scale-pattern': 'Zähle Übergänge auf dem Klavier: Ganzton = 2, Halbton = 1.',
    'contextHint2_scale-pattern':
      'Eine Durtonleiter hat ihre Halbtonschritte zwischen Stufe 3–4 und 7–8.',
    'contextExplain_scale-pattern':
      'Die Folge wird aus allen benachbarten klingenden Tonhöhen berechnet, nicht aus der Anzahl sichtbarer Vorzeichen.',
    'contextQuestion_scale-degree':
      'Auf welcher Stufe der gezeigten Durtonleiter liegt {{focus}}? Zähle den Anfangston als 1.',
    'contextHint1_scale-degree':
      'Die Tonika ist Stufe 1; die weiteren Tonleitertöne folgen als 2, 3 und so weiter.',
    'contextHint2_scale-degree':
      'Lies vom tatsächlichen Anfangston aus. C ist nicht in jeder Tonart Stufe 1.',
    'contextExplain_scale-degree':
      'Die Stufe ergibt sich aus der Position des gefragten Tons in dieser Tonleiter. Der wiederholte Oktavton entspricht erneut der Tonika.',
    'contextQuestion_fifth-neighbour':
      'Welche Tonart liegt von {{key}} aus eine Quinte {{direction}} auf dem Quintenzirkel? Der Modus bleibt gleich.',
    'contextHint1_fifth-neighbour':
      'Eine Quinte aufwärts geht auf dem Quintenzirkel einen Schritt in die Kreuzrichtung. Das kann zuerst ein vorhandenes b entfernen.',
    'contextHint2_fifth-neighbour':
      'Abwärts geht es einen Schritt in die b-Richtung. Das kann zuerst ein vorhandenes Kreuz entfernen.',
    'contextExplain_fifth-neighbour':
      'Benachbarte Positionen des Quintenzirkels unterscheiden sich um genau eine Vorzeichnungseinheit. Grundton und Modus werden gemeinsam berücksichtigt.',
    'contextQuestion_relative-key': 'Welche Paralleltonart teilt die Vorzeichnung mit {{key}}?',
    'contextHint1_relative-key':
      'Paralleltonarten haben verschiedene Grundtöne und verschiedene Modi, aber dieselbe Vorzeichnung.',
    'contextHint2_relative-key':
      'Von Dur aus liegt der Grundton der Paralleltonart eine kleine Terz tiefer. Gleichnamiges Moll wäre eine Varianttonart.',
    'contextHint2_relative-key_minor':
      'Von Moll aus liegt der Grundton der Paralleltonart eine kleine Terz höher. Gleichnamiges Dur wäre eine Varianttonart.',
    'contextExplain_relative-key':
      'Die Vorzeichnung bleibt gleich, also Art und Anzahl der Vorzeichen; der Modus wechselt. Deutsches Paralleltonart entspricht englischem relative key, nicht parallel key.',
    'contextQuestion_chord-member':
      'Welcher Ton ist hier {{role}} des Dreiklangs? Die Lage kann wechseln.',
    'contextHint1_chord-member':
      'Sortiere den geschriebenen Dreiklang gedanklich in Grundstellung.',
    'contextHint2_chord-member':
      'Grundton, Terz und Quinte werden vom Akkordgrundton aus benannt. Der tiefste Ton kann eine andere Rolle haben.',
    'contextExplain_chord-member':
      'Aus den notierten Tönen ergibt sich der vollständige Dreiklang und daraus die gefragte Akkordtonrolle. Eine Umkehrung verändert diese Rollen nicht.',
    'contextQuestion_chord-member_root': 'Welcher Ton ist hier {{role}} des Dreiklangs?',
    'contextHint1_chord-member_root':
      'Der Dreiklang steht in Grundstellung: Seine Töne liegen in Terzen übereinander.',
    'contextHint2_chord-member_root':
      'Grundton, Terz und Quinte werden vom Akkordgrundton aus benannt. In Grundstellung ist der tiefste Ton der Grundton.',
    'contextExplain_chord-member_root':
      'Aus den notierten Tönen ergibt sich der vollständige Dreiklang. Vom Grundton aus folgen Terz und Quinte.',
    'contextQuestion_chord-root': 'Was ist der Grundton dieses geschriebenen Dreiklangs?',
    'contextHint1_chord-root': 'Grundton und tiefster klingender Ton sind verschiedene Begriffe.',
    'contextHint2_chord-root':
      'Suche die Terzschichtung in Grundstellung. Der Bass entscheidet nur über die Umkehrung.',
    'contextExplain_chord-root':
      'Die Akkordidentität ergibt sich aus allen drei geschriebenen Tönen. Ein höher notierter Grundton bleibt der Grundton.',
    'contextExplain_chord-root_root':
      'Die drei Töne liegen bereits in Terzschichtung. Hier ist der tiefste Ton deshalb zugleich der Grundton.',
    'contextQuestion_diatonic-triad':
      'Welche Dreiklangart entsteht auf Stufe {{degree}} in {{key}}, wenn du nur Tonleitertöne in Terzen schichtest?',
    'contextQuestion_diatonic-triad_minor':
      'Welche Dreiklangart entsteht auf Stufe {{degree}} in {{key}}, wenn du nur Tonleitertöne in Terzen schichtest? Moll ist hier natürliches Moll.',
    'contextHint1_diatonic-triad':
      'Nimm Stufe n, n+2 und n+4; setze oberhalb der siebten Stufe die Tonleiter in der nächsten Oktave fort.',
    'contextHint2_diatonic-triad':
      'Dreiklangsarten der Stufen 1–7 in Dur: Dur–Moll–Moll–Dur–Dur–Moll–vermindert.',
    'contextHint2_diatonic-triad_minor':
      'Dreiklangsarten der Stufen 1–7 in natürlichem Moll: Moll–vermindert–Dur–Moll–Moll–Dur–Dur.',
    'contextExplain_diatonic-triad':
      'Auf Stufe {{degree}} von {{key}} entstehen aus Tonleitertönen in Terzen: {{notes}}.',
    'contextQuestion_period-context':
      'Welche Epoche der groben europäischen Übersicht passt zum ausdrücklich angegebenen Werkjahr und Merkmal dieses Lehrdossiers?',
    'contextHint1_period-context':
      'Nutze das angegebene Werkjahr gemeinsam mit dem Merkmal; ein Klangmerkmal allein datiert kein Werk.',
    'contextHint2_period-context':
      'Die Beispiele liegen weit von den Übergängen. Die Übersicht ist europäisch, mit überlappenden Grenzen.',
    'contextExplain_period-context':
      'Das Lehrdossier nennt das Werkjahr {{year}}. In der groben europäischen Übersicht liegt es deutlich innerhalb einer Epoche; das Merkmal passt dazu.',
    'contextQuestion_jazz-source':
      'Welche Aussage wird von dieser fiktiven Quelle zum Jazzkontext tatsächlich gestützt?',
    'contextHint1_jazz-source':
      'Unterscheide eine dokumentierte Aufführung von der Entstehung einer ganzen Musiktradition.',
    'contextHint2_jazz-source':
      'Eine Aufnahme belegt ihren aufgenommenen Klang; ein Programm eine Ankündigung; ein Bericht die Sicht seines Verfassers.',
    'contextExplain_jazz-source':
      'Das Medium begrenzt die Aussage. Die früheste erhaltene oder kommerziell veröffentlichte Quelle beweist nicht den ersten musikalischen Ursprung.',
    'contextQuestion_popular-source':
      'Welche Aussage wird von dieser fiktiven Quelle zu populärer Musik tatsächlich gestützt?',
    'contextHint1_popular-source':
      'Frage, ob die Quelle Klang, Ankündigung, Meinung oder Verbreitung dokumentiert.',
    'contextHint2_popular-source_recording':
      'Spiele die Aufnahme in Gedanken ab: Was könntest du dabei selbst nachprüfen, und was müsste dir eine andere Quelle sagen?',
    'contextHint2_popular-source_programme':
      'Wird ein Programm vor oder nach der Veranstaltung gedruckt? Überlege, was es deshalb noch nicht wissen kann.',
    'contextHint2_popular-source_report':
      'Ein Bericht hat einen Verfasser. Überlege, ob eine andere Person im Publikum dasselbe anders beschreiben könnte.',
    'contextHint2_popular-source_broadcast':
      'Was lässt sich allein daraus schließen, dass es diese Sendung gab? Trenne das von Entstehung und Wirkung der Musik.',
    'contextHint2_popular-source_stream':
      'Was lässt sich allein daraus schließen, dass es diesen Stream gab? Trenne das von Entstehung und Wirkung der Musik.',
    'contextExplain_popular-source':
      'Aufnahme, Medienkanal und Werkentstehung sind unterschiedliche Ebenen. Die Antwort bleibt bei der tatsächlich dokumentierten Ebene.',
    'contextQuestion_source-comparison':
      'Wie lässt sich das Verhältnis der beiden fiktiven Quellen begründet beschreiben?',
    'contextHint1_source-comparison':
      'Vergleiche zuerst, welches Ereignis oder welche Aussage jede Datumsangabe betrifft.',
    'contextHint2_source-comparison':
      'Beide Angaben datieren dasselbe Ereignis. Vergleiche die Jahre und bedenke, dass eine Quelle von der anderen abhängen kann.',
    'contextHint2_source-comparison_work-recording':
      'Ein Werk kann lange vor seiner Aufnahme entstanden sein. Prüfe, ob beide Jahre dasselbe Ereignis datieren.',
    'contextHint2_source-comparison_advertised-performed':
      'Ein Programm nennt, was geplant ist. Ein Bericht beschreibt, was geschehen ist. Prüfe, welche Rolle jede Angabe hat.',
    'contextExplain_source-comparison':
      'Zwei verschiedene Jahre für dieselbe Aufführung können nicht beide stimmen. Ohne weitere Belege bleibt der Widerspruch offen.',
    'contextExplain_source-comparison_advertised-performed':
      'Das Programm belegt nur die Ankündigung, der Bericht beschreibt die Aufführung selbst. Geplantes und Geschehenes sind verschiedene Aussagen, auch wenn die Jahre gleich sind.',
    'contextExplain_source-comparison_work-recording':
      'Werkjahr und Aufnahmedatum datieren verschiedene Ereignisse. Ob die Jahre gleich oder verschieden sind, ergibt deshalb keinen Widerspruch.',
    'contextExplain_source-comparison_agree':
      'Beide Berichte stimmen überein. Das ist noch keine unabhängige Bestätigung, denn ein Bericht kann vom anderen übernommen sein.',
    question_octaveName: 'Welche {{system}} entspricht {{name}}?',
    scientificSystem: '$t(glossary:scientificNotation)',
    helmholtzSystem: '$t(glossary:helmholtzNotation)',
    question_grandStaff:
      'Welche Taste gehört zum einzigen notierten Ton? Gezeigt ist ein $t(glossary:grandStaff_one).',
    octaveNameExplanation:
      '{{source}} und {{answer}} bezeichnen dieselbe Tonhöhe. Die wissenschaftliche Oktavnummer {{octave}} beginnt bei C und gilt bis zum folgenden B (deutsch H). Groß-/Kleinschreibung und Hochzahlen geben bei Helmholtz die Lage an.',
    octaveNameHint1:
      'Lies zuerst die Lage: c = C3, c¹ = C4, c² = C5. Jeder neue Abschnitt beginnt bei C.',
    octaveNameHint2:
      'Die Zahl gilt für alle sieben Stammtöne der Lage: h = B3 und h¹ = B4. Internationales B ist deutsches H.',
    grandStaffHint1:
      'Suche das System mit der Note. Oben gilt der $t(glossary:trebleClef_one), unten der $t(glossary:bassClef_one).',
    grandStaffHint2:
      'c¹/C4 steht oben auf der ersten $t(glossary:ledgerLine_one) unter dem System und unten auf der ersten darüber. Beide Schreibweisen gehören zu derselben Taste.',
    grandStaffDescription:
      'Großes System: oben Violinschlüssel, unten Bassschlüssel. {{description}} Das System im {{silent}} enthält eine ganze Pause.',
    type_LISTENING_CHOICE: 'Hören und vergleichen',
    question_listening_pulse:
      'Höre die zwei gleichmäßigen Pulsgruppen. Wie viele Schläge gehören jeweils zu einer Gruppe? Zähle den höheren Startklang als 1; der nächste Start gehört zur nächsten Gruppe.',
    'question_listening_rhythm-compare':
      'Höre Beispiel A und nach der Pause Beispiel B. Haben beide denselben Rhythmus? Vergleiche Einsätze, Tondauern und Pausen.',
    'question_listening_rhythm-choice':
      'Welches der drei Notenbilder passt zum gehörten Rhythmus? Alle Beispiele verwenden dieselbe Tonhöhe.',
    'question_listening_pitch-direction':
      'Höre die beiden Töne nacheinander. Ist der zweite höher, tiefer oder gleich hoch?',
    'question_listening_melody-compare':
      'Höre Tonfolge A und nach der Pause Tonfolge B. Stimmen alle Tonhöhen in derselben Reihenfolge und alle Dauern überein?',
    question_listening_observation:
      'Welche Aussage beschreibt etwas, das du in diesem Lehrbeispiel direkt hören kannst?',
    listeningOption: 'Notenbild {{count}}',
    listeningClip: 'Hörbeispiel {{count}}',
    listeningPulseCount: 'Pulsgruppe mit {{count}} Schlägen',
    listeningSame: 'Gleich',
    listeningDifferent: 'Verschieden',
    listeningUp: 'Zweiter Ton höher',
    listeningDown: 'Zweiter Ton tiefer',
    listeningRepeat: 'Gleiche Tonhöhe',
    listeningSingle: 'Die Töne beginnen jeweils nacheinander',
    listeningTogether: 'Mindestens zwei Töne beginnen zugleich',
    listeningDate: 'Das Werk entstand sicher im Jahr 1750',
    listeningPlace: 'Die Musik wurde sicher in einer Kirche aufgeführt',
    listeningHint1:
      'Höre zuerst das ganze Beispiel. Du kannst es stoppen und erneut starten. Achte auf die Eigenschaft, nach der die Frage fragt.',
    listeningHint2_pulse:
      'Zähle ab dem höheren Klang mit 1 weiter, bis der nächste höhere Klang kommt. Dieser gehört schon zur nächsten Gruppe.',
    'listeningHint2_rhythm-compare':
      'Klopfe Beispiel A nach und vergleiche es mit B: Fällt jeder Einsatz auf denselben Zeitpunkt? Stimmen auch die Tondauern und die Pausen überein?',
    'listeningHint2_rhythm-choice':
      'Klopfe den gehörten Rhythmus nach. Achte auf lange Töne und Pausen und schließe Notenbilder aus, die an dieser Stelle etwas anderes zeigen.',
    'listeningHint2_rhythm-choice-dotted':
      'Ein Punkt verlängert einen Ton um die Hälfte. Achte darauf, welcher Ton länger klingt und ob der kurze Ton davor oder danach kommt.',
    'listeningHint2_pulse-subdivision':
      'Der höhere Anfangston ist 1. Zähle jeden weiteren Ton mit, bis der nächste höhere Anfangston kommt.',
    'listeningHint2_rhythm-completion':
      'Zähle den Takt mit: 1, 2, 3, 4. Achte nur auf die vierte Zählzeit: Wie viele Töne beginnen dort, und klingen sie gleich lang?',
    'listeningHint2_pitch-direction':
      'Summe den ersten Ton nach. Prüfe dann, ob du für den zweiten mit der Stimme höher gehen, tiefer gehen oder auf demselben Ton bleiben musst.',
    'listeningHint2_melody-compare':
      'Achte nur auf die Tonhöhen, der Rhythmus ändert sich nicht. Vergleiche Ton für Ton; schon eine einzige Abweichung zählt.',
    'listeningHint2_melodic-memory':
      'Summe A in Gedanken nach und zähle beim Hören von B die Töne mit: eins, zwei, drei, vier. Merke dir, bei welcher Zahl B von A abweicht.',
    'listeningHint2_scale-mode':
      'Vergleiche den dritten Ton mit dem Grundton: Eine große Terz gehört zu Dur, eine kleine Terz zu Moll.',
    listeningHint2_observation:
      'Prüfe jede Aussage einzeln: Kannst du sie allein durch Hinhören bestätigen, oder brauchst du dafür eine weitere Quelle?',
    listeningExplanation_pulse:
      'Der höhere Klang markiert jeweils den Gruppenanfang. Zwischen zwei Anfängen gehören die gleichmäßigen Schläge zu einer Gruppe. Antwort: {{answer}}. Der nächste Start gehört bereits zur nächsten Gruppe.',
    'listeningExplanation_rhythm-compare':
      'Die Bewertung vergleicht die tatsächlichen Einsätze, Tondauern und Pausen beider Klangquellen. Antwort: {{answer}}. Die Tonhöhe bleibt in diesen Aufgaben gleich.',
    'listeningExplanation_rhythm-choice':
      '{{answer}} hat dieselben Einsätze, Tondauern und Pausen wie das gespielte Beispiel. Die drei vollständigen Takte unterscheiden sich hörbar.',
    'listeningExplanation_pitch-direction':
      'Die zweite klingende Tonhöhe wird mit der ersten verglichen. Antwort: {{answer}}. Lautstärke und Dauer entscheiden nicht über höher oder tiefer.',
    'listeningExplanation_melody-compare':
      'Verglichen werden die klingenden Tonhöhen, ihre Reihenfolge, Einsätze und Dauern. Antwort: {{answer}}. Hier meint „gleich“ dieselben Tonhöhen, nicht nur eine ähnliche Richtung.',
    listeningExplanation_observation:
      'Die Aussage „{{answer}}“ ist im Klangbeispiel überprüfbar. Jahr und Aufführungsort lassen sich daraus allein nicht sicher bestimmen. Dies ist ein eigenes Klavier-Lehrmodell und keine historische Aufnahme.',
    orderRule_periods:
      'Ordne nach der üblichen groben europäischen Epochenfolge; die Grenzen können sich überschneiden.',
    order_periods_ascending: 'von früher nach später',
    order_periods_descending: 'von später nach früher',
    knowledgeHint_soundSources:
      'Lies die beschriebene Eigenschaft genau. Trenne den Begriff von verwandten Kategorien und beachte die Grenzen der Quelle.',
    knowledgeHistory_soundSources_voice: '$t(glossary:voice_one)',
    knowledgeHistoryDefinition_soundSources_voice:
      'Der Klang entsteht durch die schwingenden Stimmlippen eines singenden Menschen.',
    knowledgeHistory_soundSources_instrument: '$t(glossary:instrument_one)',
    knowledgeHistoryDefinition_soundSources_instrument:
      'Eine spielende Person bringt etwa eine Saite oder Luftsäule zum Schwingen.',
    knowledgeHistory_soundSources_recording: '$t(glossary:recording_one)',
    knowledgeHistoryDefinition_soundSources_recording:
      'Gespeicherter Klang wird wiedergegeben; er kann Stimmen, Instrumente oder elektronische Klänge enthalten.',
    knowledgeHistory_soundSources_electronic: '$t(glossary:electronicSound)',
    knowledgeHistoryDefinition_soundSources_electronic:
      'Der Klang entsteht erst als Signal in einem Gerät oder Programm, nicht durch schwingende Stimmlippen, Saiten oder Luftsäulen und nicht durch bloßes Abspielen einer fertigen Aufnahme.',
    knowledgeHint_sourceTypes:
      'Lies die beschriebene Eigenschaft genau. Trenne den Begriff von verwandten Kategorien und beachte die Grenzen der Quelle.',
    knowledgeHistory_sourceTypes_score: '$t(glossary:scoreSource_one)',
    knowledgeHistoryDefinition_sourceTypes_score:
      'Eine schriftliche Quelle legt Tonhöhen, Dauern und weitere Spielanweisungen fest; sie ist selbst keine klingende Aufführung.',
    knowledgeHistory_sourceTypes_recording: '$t(glossary:recording_one)',
    knowledgeHistoryDefinition_sourceTypes_recording:
      'Diese Quelle dokumentiert eine bestimmte klingende Darbietung einschließlich ihrer Interpretationsentscheidungen.',
    knowledgeHistory_sourceTypes_report: '$t(glossary:report_one)',
    knowledgeHistoryDefinition_sourceTypes_report:
      'Ein Mensch beschreibt ein musikalisches Ereignis in Worten; seine Perspektive und Erinnerung sind zu prüfen.',
    knowledgeHistory_sourceTypes_programme: '$t(glossary:programmeSource_one)',
    knowledgeHistoryDefinition_sourceTypes_programme:
      'Eine Ankündigung nennt beispielsweise Werke, Mitwirkende, Ort und Termin; sie beweist allein nicht, dass alles wie angekündigt stattfand.',
    knowledgeHint_context:
      'Lies die beschriebene Eigenschaft genau. Trenne den Begriff von verwandten Kategorien und beachte die Grenzen der Quelle.',
    knowledgeHistory_context_place: '$t(glossary:place_one)',
    knowledgeHistoryDefinition_context_place:
      'Die Frage lautet: Wo fand die Aufführung statt, beispielsweise in einem Konzertsaal?',
    knowledgeHistory_context_time: '$t(glossary:time_one)',
    knowledgeHistoryDefinition_context_time:
      'Die Frage lautet: Wann fand das Ereignis statt? Kompositionsdatum und Aufnahmedatum können verschieden sein.',
    knowledgeHistory_context_occasion: '$t(glossary:occasion_one)',
    knowledgeHistoryDefinition_context_occasion:
      'Die Frage lautet: Zu welchem Ereignis gehörte die Musik, beispielsweise zu einer Hochzeit?',
    knowledgeHistory_context_author: '$t(glossary:author)',
    knowledgeHistoryDefinition_context_author:
      'Die Frage lautet: Wer verfasste die Musik oder den Bericht? Das ist nicht automatisch dieselbe Person wie die Ausführenden.',
    knowledgeHint_periods:
      'Lies die beschriebene Eigenschaft genau. Trenne den Begriff von verwandten Kategorien und beachte die Grenzen der Quelle.',
    knowledgeHint_ORDER_periods:
      'Suche zuerst die früheste und die späteste Epoche. Ordne den Rest dazwischen ein und beachte die gefragte Richtung.',
    knowledgeHistory_periods_medieval: '$t(glossary:medieval)',
    knowledgeHistoryDefinition_periods_medieval:
      'In dieser groben europäischen Kunstmusik-Übersicht etwa 500–1400; die Grenzen unterscheiden sich nach Region und Thema.',
    knowledgeHistory_periods_renaissance: '$t(glossary:renaissance)',
    knowledgeHistoryDefinition_periods_renaissance:
      'In dieser groben europäischen Kunstmusik-Übersicht etwa 1400–1600, nach dem Mittelalter und vor dem Barock.',
    knowledgeHistory_periods_baroque: '$t(glossary:baroque)',
    knowledgeHistoryDefinition_periods_baroque:
      'In dieser groben europäischen Kunstmusik-Übersicht etwa 1600–1750, nach der Renaissance und vor der Klassik.',
    knowledgeHistory_periods_classical: '$t(glossary:classicalPeriod)',
    knowledgeHistoryDefinition_periods_classical:
      'In dieser groben europäischen Kunstmusik-Übersicht etwa 1750–1820; Überschneidungen mit der Romantik sind möglich.',
    knowledgeHistory_periods_romantic: '$t(glossary:romanticPeriod)',
    knowledgeHistoryDefinition_periods_romantic:
      'In dieser groben europäischen Kunstmusik-Übersicht vor allem das 19. Jahrhundert, ungefähr 1800–1900.',
    knowledgeHistory_periods_since1900: '$t(glossary:musicSince1900)',
    knowledgeHistoryDefinition_periods_since1900:
      'In dieser Übersicht das 20. und 21. Jahrhundert mit vielen gleichzeitig bestehenden Stilen; kein einzelner Klangstil.',
    knowledgeHint_genreContext:
      'Lies die beschriebene Eigenschaft genau. Trenne den Begriff von verwandten Kategorien und beachte die Grenzen der Quelle.',
    knowledgeHistory_genreContext_genre: '$t(glossary:genre_one)',
    knowledgeHistoryDefinition_genreContext_genre:
      'Die Frage lautet: Welche Art von Werk ist es, beispielsweise eine Oper oder eine Sinfonie?',
    knowledgeHistory_genreContext_forces: '$t(glossary:performingForces_one)',
    knowledgeHistoryDefinition_genreContext_forces:
      'Die Frage lautet: Welche Stimmen oder Instrumente wirken mit, beispielsweise ein Chor oder ein Streichquartett?',
    knowledgeHistory_genreContext_occasion: '$t(glossary:occasion_one)',
    knowledgeHistoryDefinition_genreContext_occasion:
      'Die Frage lautet: Bei welchem konkreten Ereignis wurde Musik aufgeführt, beispielsweise bei einer Trauung?',
    knowledgeHistory_genreContext_function: '$t(glossary:function_one)',
    knowledgeHistoryDefinition_genreContext_function:
      'Die Frage lautet: Wozu diente die Musik, beispielsweise zum Tanzen, zur Andacht oder zum konzentrierten Zuhören?',
    knowledgeHint_evidence:
      'Lies die beschriebene Eigenschaft genau. Trenne den Begriff von verwandten Kategorien und beachte die Grenzen der Quelle.',
    knowledgeHistory_evidence_observation: '$t(glossary:observation_one)',
    knowledgeHistoryDefinition_evidence_observation:
      'Eine Aussage beschreibt direkt Gehörtes, beispielsweise zwei gleichzeitig erklingende Tonhöhen.',
    knowledgeHistory_evidence_metadata: '$t(glossary:sourceInformation_one)',
    knowledgeHistoryDefinition_evidence_metadata:
      'Eine beschriftete Quelle nennt etwa Urheberschaft, Ort oder Datum; ihre Zuverlässigkeit ist gesondert zu prüfen.',
    knowledgeHistory_evidence_inference: '$t(glossary:inference_one)',
    knowledgeHistoryDefinition_evidence_inference:
      'Aus Beobachtungen und Quellen wird eine begründete Vermutung abgeleitet; sie ist nicht identisch mit einer direkten Wahrnehmung.',
    knowledgeHistory_evidence_uncertainty: '$t(glossary:uncertainty)',
    knowledgeHistoryDefinition_evidence_uncertainty:
      'Fehlende oder widersprüchliche Belege werden ausdrücklich benannt; ein Klang allein verrät keinen sicheren Ort oder Entstehungszeitpunkt.',
    question_durationSymbol: 'Welchen Wert hat dieses Zeichen für eine {{kind}}?',
    question_measureGap: 'Welche {{kind}} ergänzt diesen Takt auf genau vier Viertelwerte?',
    measureGapDescription:
      'Vier-Viertel-Takt. Vorhanden, in Reihenfolge: {{events}}. Am Ende fehlt eine {{kind}}.',
    measureGapExplanation:
      'Die vorhandenen Werte ergeben {{used}} Viertelwerte. 4 − {{used}} = {{missing}}. Es fehlt: {{answer}}. Pausen zählen mit; Taktstriche haben keine Dauer.',
    durationSymbolHint1:
      'Betrachte den Notenkopf: Ist er gefüllt? Achte dann auf den Hals und die Zahl der Fähnchen.',
    durationSymbolHint1_rest:
      'Bei den rechteckigen Pausen entscheidet, ob sie an der Linie hängen oder auf ihr liegen. Bei den schrägen Zeichen zählt die Zahl der Haken.',
    durationSymbolHint2:
      'Bei Noten halbiert jeder Schritt von ganz zu halb, Viertel, Achtel und Sechzehntel die Dauer. Pausenzeichen haben dieselben Zeitwerte.',
    measureGapHint1:
      'Rechne Noten und Pausen in Viertelwerte um. Addiere sie und ziehe die Summe von vier ab.',
    measureGapHint2:
      'Eine Halbe zählt zwei Viertel, zwei Achtel zählen ein Viertel, vier Sechzehntel zählen ein Viertel. Der fehlende Wert muss genau passen.',
    knowledgeRestDuration: 'Stille für {{value}} × die Dauer einer ganzen Note.',
    question_barlineSymbol: 'Welches Zeichen siehst du?',
    knowledge_barlines_repeatStart: '$t(glossary:repeatSign_one) (Anfang)',
    knowledge_barlines_repeatEnd: '$t(glossary:repeatSign_one) (Ende)',
    knowledgeDefinition_barlines_repeatStart:
      'Hier beginnt der Abschnitt, der noch einmal gespielt wird.',
    knowledgeDefinition_barlines_repeatEnd:
      'Spiele den Abschnitt noch einmal. Fehlt das Anfangszeichen, beginne am Stückanfang.',
    barlineShape_repeatLeft:
      'Zwei senkrechte Striche, links dick und rechts dünn. Rechts stehen zwei Punkte.',
    barlineShape_repeatRight: 'Zwei Punkte, danach ein dünner und ein dicker senkrechter Strich.',
    barlineShape_barlineFinal: 'Ein dünner und ein dicker senkrechter Strich.',
    barlineShape_barlineSingle: 'Ein einzelner dünner senkrechter Strich.',
    knowledge_barlines_single: '$t(glossary:barline_one)',
    knowledge_barlines_final: '$t(glossary:finalBarline_one)',
    knowledgeDefinition_barlines_single:
      'Eine dünne senkrechte Linie trennt benachbarte Takte; sie hat selbst keine Dauer.',
    knowledgeDefinition_barlines_final:
      'Eine dünne und eine dicke senkrechte Linie kennzeichnen das Ende eines Stücks oder abgeschlossenen Abschnitts.',
    knowledgeHint_rests:
      'Pausen haben feste Zeitwerte. Der gleichmäßige Puls läuft während der Stille weiter.',
    knowledgeHint_barlines:
      'Eine einzelne dünne Linie grenzt Takte ab; dünn plus dick kennzeichnet einen Abschluss.',
    durationShape_note_whole: 'Ungefüllter ovaler Notenkopf ohne Hals.',
    durationShape_note_half: 'Ungefüllter ovaler Notenkopf mit Hals, ohne Fähnchen.',
    durationShape_note_quarter: 'Gefüllter Notenkopf mit Hals, ohne Fähnchen.',
    durationShape_note_eighth: 'Gefüllter Notenkopf mit Hals und einem Fähnchen.',
    durationShape_note_sixteenth: 'Gefüllter Notenkopf mit Hals und zwei Fähnchen.',
    durationShape_rest_whole: 'Gefülltes Rechteck, das unter einer kurzen Bezugslinie hängt.',
    durationShape_rest_half: 'Gefülltes Rechteck, das auf einer kurzen Bezugslinie sitzt.',
    durationShape_rest_quarter:
      'Senkrechtes, gezacktes Pausenzeichen mit einem gebogenen unteren Ende.',
    durationShape_rest_eighth: 'Schräges Pausenzeichen mit einem Haken.',
    durationShape_rest_sixteenth: 'Schräges Pausenzeichen mit zwei Haken.',
    measureGapSlot: 'Fehlender Wert',
    measureGapCapacity: 'Ziel: insgesamt vier Viertelwerte',

    knowledgeStart: 'Wissen, Zuordnen und Reihenfolgen üben',
    knowledgeIntro:
      'Neun Aufgaben: Begriffe aus den Grundlagen erkennen, Erklärungen zuordnen und Notenwerte oder Tonhöhen ordnen.',
    type_KNOWLEDGE_MC: 'Wissensfrage',
    type_MATCH: 'Begriffe zuordnen',
    type_ORDER: 'Reihenfolge bilden',
    question_KNOWLEDGE_MC: 'Welcher Begriff passt zu dieser Erklärung? {{definition}}',
    question_MATCH:
      'Ordne jedem Begriff die passende Erklärung zu. Jede Erklärung gehört genau zu einem Begriff.',
    question_ORDER: 'Bringe alle Angaben in die Reihenfolge {{direction}}. {{rule}}',
    knowledgeExplanation: '{{term}}: {{definition}}',
    knowledgeKeyboard_semitone: '$t(glossary:semitone_one)',
    knowledgeKeyboard_wholeTone: '$t(glossary:wholeTone_one)',
    knowledgeKeyboard_twoBlackKeys: '$t(glossary:twoBlackKeys_one)',
    knowledgeKeyboard_threeBlackKeys: '$t(glossary:threeBlackKeys_one)',
    knowledgeKeyboardDefinition_semitone:
      'Abstand zwischen unmittelbar benachbarten $t(glossary:pianoKey_other), einschließlich schwarzer Tasten. Keine Taste liegt dazwischen.',
    knowledgeKeyboardDefinition_wholeTone:
      'Abstand von zwei Schritten zu je einem $t(glossary:semitone_one). Auf der $t(glossary:keyboard_one) liegt genau eine Taste zwischen Start und Ziel.',
    knowledgeKeyboardDefinition_twoBlackKeys:
      'Wiederkehrende Gruppe aus zwei schwarzen Tasten. Die weiße Taste unmittelbar links davon heißt C.',
    knowledgeKeyboardDefinition_threeBlackKeys:
      'Wiederkehrende Gruppe aus drei schwarzen Tasten. Die weiße Taste unmittelbar links davon heißt F.',
    knowledgeHint_keyboard:
      'Nutze die Gruppen schwarzer Tasten als Orientierung und zähle alle Tastenschritte, auch über schwarze Tasten.',
    knowledge_pulse_pulse: '$t(glossary:pulse)',
    knowledge_pulse_rhythm: '$t(glossary:rhythm_one)',
    knowledge_pulse_metronome: '$t(glossary:metronome_one)',
    knowledge_pulse_countIn: '$t(glossary:countIn)',
    knowledge_tempo_tempo: '$t(glossary:tempo)',
    knowledge_tempo_bpm: '$t(glossary:beatsPerMinute)',
    knowledge_tempo_faster: 'Höheres $t(glossary:tempo)',
    knowledge_tempo_slower: 'Niedrigeres $t(glossary:tempo)',
    knowledge_beatGroup_first: 'Erster $t(glossary:beat_one)',
    knowledge_beatGroup_duple: '$t(glossary:beatGroup_one) aus zwei Schlägen',
    knowledge_beatGroup_triple: '$t(glossary:beatGroup_one) aus drei Schlägen',
    knowledge_beatGroup_quadruple: '$t(glossary:beatGroup_one) aus vier Schlägen',
    knowledgeDefinition_pulse_pulse:
      'Gleichmäßiger Grundschlag, der beim Musizieren als zeitliche Orientierung dient. Seine Abstände bleiben hier gleich.',
    knowledgeDefinition_pulse_rhythm:
      'Die zeitliche Folge von klingenden Ereignissen und Pausen. Sie kann lange und kurze Dauern enthalten, während der Grundschlag gleichmäßig weiterläuft.',
    knowledgeDefinition_pulse_metronome:
      'Gerät oder App, die gleichmäßige Klicks in einer gewählten Geschwindigkeit erzeugt.',
    knowledgeDefinition_pulse_countIn:
      'Gleichmäßiger Vorlauf vor dem eigenen Einsatz. Er macht Geschwindigkeit und Beginn gemeinsam hörbar.',
    knowledgeDefinition_tempo_tempo:
      'Geschwindigkeit des Grundschlags. Sie bestimmt, wie schnell die gleichmäßigen Klicks aufeinanderfolgen.',
    knowledgeDefinition_tempo_bpm:
      'Einheit für die Anzahl der Grundschläge in einer Minute. Bei 60 liegt zwischen zwei Klicks eine Sekunde.',
    knowledgeDefinition_tempo_faster:
      'Mehr Grundschläge pro Minute als zuvor: Die Abstände zwischen den Klicks werden kürzer.',
    knowledgeDefinition_tempo_slower:
      'Weniger Grundschläge pro Minute als zuvor: Die Abstände zwischen den Klicks werden länger.',
    knowledgeDefinition_beatGroup_first:
      'Hier die betonte Zählposition, bei der eine neue Gruppe beginnt. Gezählt wird wieder ab 1; der zeitliche Abstand bleibt gleich.',
    knowledgeDefinition_beatGroup_duple:
      'Wiederkehrendes Zählmuster 1–2, 1–2. Nach der zweiten Position beginnt die nächste Gruppe.',
    knowledgeDefinition_beatGroup_triple:
      'Wiederkehrendes Zählmuster 1–2–3, 1–2–3. Nach der dritten Position beginnt die nächste Gruppe.',
    knowledgeDefinition_beatGroup_quadruple:
      'Wiederkehrendes Zählmuster 1–2–3–4, 1–2–3–4. Nach der vierten Position beginnt die nächste Gruppe.',
    knowledgeHint_pulse:
      'Unterscheide gleichmäßige Orientierung, die Folge von Klängen und Pausen, das Klickgerät und den Vorlauf vor dem Einsatz.',
    knowledgeHint_tempo:
      'Vergleiche Geschwindigkeit, ihre Einheit und die Änderung der Klickabstände: mehr Schläge pro Minute bedeuten kürzere Abstände.',
    knowledgeHint_beatGroup:
      'Zähle jede Position einmal. Nach dem Gruppenende folgt wieder 1; die Betonung verändert nicht den Zeitabstand.',
    type_PULSE_TAP: '$t(glossary:pulse) mittippen',
    question_PULSE_TAP:
      'Tippe nach dem $t(glossary:countIn) auf jeden Klick: {{count}} gleichmäßige Schläge bei {{bpm}} Schlägen pro Minute. Höre zuerst eine ganze Gruppe; bei der nächsten 1 beginnt deine Aufnahme.',
    pulseDescription:
      '{{count}} gleichmäßige Zählpositionen bei {{bpm}} Schlägen pro Minute. Die erste Position ist betont; alle Zeitabstände sind gleich.',
    pulseGroup: '{{count}} Schläge · {{bpm}} BPM · 1 beginnt die Gruppe',
    pulseHint1:
      'Höre zuerst die ganze Einzählgruppe. Tippe ab der nächsten betonten 1 auf jeden Klick, auch auf die unbetonten.',
    pulseHint2:
      'Tippe genau {{count}} Mal in gleichmäßigen Abständen bei {{bpm}} Schlägen pro Minute. Gedrückthalten zählt als ein Anschlag.',
    pulseExplanation:
      '{{matched}} von {{total}} Schlägen innerhalb von ±{{tolerance}} ms; {{missing}} fehlen oder liegen außerhalb, {{extra}} sind zusätzlich. {{pattern}} Tippe jeden Klick einmal. Die betonte 1 ist nicht länger als die anderen Schläge.',
    pulseSolution:
      '{{pattern}} Tippe jeden Klick einmal. Die betonte 1 ist nicht länger als die anderen Schläge.',
    pulsePattern: 'Schläge nach Aufnahmebeginn: {{times}} ms.',
    pulseTapHint: 'Tippe bei jedem Klick auf die Taste. Gedrückthalten zählt einmal.',
    pulseTapKeysHint:
      'Tippe bei jedem Klick auf die Taste oder drücke die Leertaste. Gedrückthalten zählt einmal.',
    pulseWindow: 'Getroffen ist, was höchstens {{tolerance}} ms neben dem Klick liegt.',
    pulseTarget: 'Schlag {{index}}',
    knowledgeRaises: 'Erhöht einen Stammton um {{distance}}.',
    knowledgeLowers: 'Erniedrigt einen Stammton um {{distance}}.',
    knowledgeNatural:
      'Hebt eine geltende Alteration auf und stellt die natürliche Tonhöhe des Stammtons her.',
    knowledgeDuration: 'Wert: {{value}} × $t(glossary:notes.whole_one).',
    knowledgeInterval: 'Umfasst {{positions}} (Start und Ziel mitgezählt) und {{distance}}.',
    knowledgePositions_one: '{{count}} Stammtonstufe',
    knowledgePositions_other: '{{count}} Stammtonstufen',
    knowledgeTriad:
      '$t(glossary:triad_one) in Terzschichtung: Die Töne liegen {{pattern}} $t(glossary:semitone_other) über dem $t(glossary:root_one).',
    knowledgeTriad_major: '$t(glossary:major)-$t(glossary:triad_one)',
    knowledgeTriad_minor: '$t(glossary:minor)-$t(glossary:triad_one)',
    knowledgeTriad_diminished: 'Verminderter $t(glossary:triad_one)',
    knowledgeTriad_augmented: 'Übermäßiger $t(glossary:triad_one)',
    knowledgeScale:
      '$t(glossary:scale_one) aufwärts: Die aufeinanderfolgenden Schritte über eine Oktave zählen {{pattern}} $t(glossary:semitone_other).',
    knowledgeMeter:
      '{{count}} Grundschläge pro $t(glossary:measure_one), jeweils im Wert {{beatOf}}. Gruppierung in Nenner-Einheiten: {{groups}}.',
    knowledgeHint_accidentals:
      'Vergleiche Erhöhen, Erniedrigen und Aufheben einer Alteration. $t(glossary:sharp_other) und $t(glossary:flat_other) verändern die natürliche Tonhöhe um einen $t(glossary:semitone_one), doppelte Zeichen um zwei.',
    knowledgeHint_noteValues:
      'Bezug für die Brüche: $t(glossary:notes.whole_one). Eine Punktierung verlängert den unpunktierten Wert um seine Hälfte.',
    knowledgeHint_intervals:
      'Zähle die Stammtöne einschließlich Start und Ziel und zusätzlich die Halbtonabstände. Gleich viele Halbtöne allein bestimmen die Schreibweise nicht.',
    knowledgeHint_triads:
      'Betrachte Grundton, Terz und Quinte in Terzschichtung. Vergleiche die Halbtonabstände vom Grundton aus.',
    knowledgeHint_scales:
      'Vergleiche die Folge der Halbtonschritte aufwärts. Klassisch melodisches Moll wird hier ausdrücklich in seiner Aufwärtsform betrachtet.',
    knowledgeHint_meters:
      'Unterscheide die Anzahl der Nenner-Einheiten von der Anzahl der Grundschläge. In Taktarten mit dreigeteilter Zählzeit (6/8, 9/8, 12/8) bilden drei Nenner-Einheiten einen Grundschlag.',
    knowledgeHint_pitches:
      'Vergleiche zuerst die Oktavlage und danach die Tonhöhe innerhalb der Oktave. Der deutsche Ton H entspricht dem englischen B.',
    knowledgeHint2_KNOWLEDGE_MC:
      'Grenze deine Auswahl auf diese beiden Begriffe ein: {{candidates}}.',
    knowledgeHint2_MATCH: 'Beginne mit diesem Paar: {{term}} – {{definition}}',
    knowledgeHint2_ORDER: 'An erster Stelle steht: {{first}}.',
    order_noteValues_ascending: 'von kurzer zu langer Dauer',
    order_noteValues_descending: 'von langer zu kurzer Dauer',
    order_pitches_ascending: 'von tief zu hoch',
    order_pitches_descending: 'von hoch zu tief',
    orderRule_noteValues: 'Verglichen wird der vollständige Notenwert einschließlich Punktierung.',
    orderRule_pitches: 'Die Oktavlage gehört zur Tonhöhe.',
    orderExplanation: 'Die richtige Reihenfolge {{direction}} lautet: {{sequence}}. {{rule}}',
    matchSelectTerm: 'Begriff zur Bearbeitung wählen',
    matchDefinitions: 'Erklärung für {{term}} wählen',
    matchUnset: 'noch nicht zugeordnet',
    matchFilled: '{{count}} von {{total}} Begriffen zugeordnet.',
    matchClear: 'Zuordnung löschen',
    orderEnd_noteValues_low: 'kürzeste Dauer',
    orderEnd_noteValues_high: 'längste Dauer',
    orderEnd_pitches_low: 'tiefster Ton',
    orderEnd_pitches_high: 'höchster Ton',
    orderEnd_periods_low: 'früheste Epoche',
    orderEnd_periods_high: 'späteste Epoche',
    orderChoices: 'Verfügbare Angaben',
    orderAnswer: 'Deine Reihenfolge',
    orderFilled: '{{count}} von {{total}} Angaben eingeordnet.',
    orderPosition: 'Position {{index}}: {{value}}',
    orderUp: '{{value}} nach oben',
    orderDown: '{{value}} nach unten',
    orderRemove: '{{value}} entfernen',
    title: 'Musik lesen und hören',
    intro:
      'Übe Notennamen und Intervalle. Wähle eine Antwort und prüfe sie. Hinweise helfen dir Schritt für Schritt.',
    start: 'Übungssatz starten',
    restart: 'Neuen Übungssatz starten',
    menuIntro: 'Frische Gelerntes auf oder wähle ein Thema.',
    topics: 'Thema frei wählen',
    later: 'Nach deinen ersten Lektionen',
    together: 'Gemeinsam und im Wettbewerb',
    deepen: 'Vertiefen und ausprobieren',
    choirEntry: 'Singe eine einzelne Stimme zu einem vierstimmigen Satz. Interner Entwurf.',
    satbEntry: 'Schreibe selbst einen Satz für vier Stimmen. Interner Entwurf.',
    levelFiveEntry: 'Neue Lektionen für Fortgeschrittene. Interner Entwurf.',
    constructionStart: 'Noten und Intervalle selbst eingeben',
    chooseSet: 'Übungssatz auswählen',
    rhythmStart: 'Rhythmus und Taktgliederung üben',
    rhythmIntro:
      'Sechs Aufgaben: Notenanfänge nach einem Einzähltakt mittippen und die Gliederung von Taktangaben bestimmen. Pausen bleiben still.',
    type_RHYTHM_TAP: '$t(glossary:rhythm_one) mittippen',
    type_METER_IDENTIFY: '$t(glossary:meter_one) gliedern',
    type_PICKUP_IDENTIFY: '$t(glossary:pickup_one) erkennen',
    question_RHYTHM_TAP:
      'Tippe jeden Notenanfang dieses Takts. Ein $t(glossary:beat_one) hat den Wert {{beatOf}}; das $t(glossary:tempo) beträgt {{bpm}} Schläge pro Minute. Nach einem Einzähltakt beginnt deine Aufnahme.',
    question_METER_IDENTIFY:
      'Wie gliedert sich diese $t(glossary:meter_one)? Wähle die Zahl der Grundschläge und ihren Notenwert.',
    question_PICKUP_IDENTIFY:
      'Ist der erste notierte Takt vor dem ersten Taktstrich ein Auftakt? Vergleiche seine Dauer mit dem folgenden vollständigen Takt.',
    pickupYes: 'Ja, ein Auftakt',
    pickupNo: 'Nein, ein vollständiger Takt',
    pickupExplanation:
      '{{meter}} fasst {{capacity}} × einen Viertelwert. Vor dem ersten Taktstrich: {{first}} × ein Viertelwert. {{answer}}. Der zweite Takt zeigt die volle Taktlänge.',
    pickupDescription:
      'Taktangabe {{meter}}. Erster Takt vor dem Taktstrich: {{events}} Danach folgt ein vollständiger Takt.',
    pickupHint1: 'Addiere nur die Notenwerte vor dem ersten Taktstrich.',
    pickupHint2:
      'Vergleiche diese Summe mit der vollen Taktlänge, hier {{count}} Viertelwerte. Zwei Achtel ergeben einen Viertelwert.',
    pickupScroll: 'Verschiebe das Notenbild seitlich, um den ganzen folgenden Takt zu sehen.',
    meterOption: '{{count}} Grundschläge mit dem Wert {{beatOf}}',
    meterExplanation:
      '{{meter}}: {{count}} Grundschläge pro $t(glossary:measure_one), jeweils im Wert {{beatOf}}. Jeder Grundschlag wird in {{division}} gleiche Teile unterteilt. Die Gruppierung in Einheiten des Nenners ist {{groups}}. Der Zähler zählt Nenner-Einheiten, nicht immer die Grundschläge.',
    rhythmExplanation:
      '{{matched}} von {{total}} Notenanfängen innerhalb von ±{{tolerance}} ms; {{missing}} fehlen oder liegen außerhalb, {{extra}} sind zusätzlich. {{pattern}} Tippe nur die Notenanfänge; während einer Pause bleibt die Hand still. Auch ein fehlender oder zusätzlicher Anschlag zählt als Fehler.',
    rhythmSolution:
      '{{pattern}} Tippe nur die Notenanfänge; während einer Pause bleibt die Hand still.',
    rhythmPattern: 'Notenanfänge nach Taktbeginn: {{times}} ms.',
    rhythmDescription: 'Taktangabe {{meter}}. {{events}}',
    rhythmEvent: '{{index}}: {{kind}}, {{duration}}.',
    rhythmNote: 'Note',
    rhythmRest: 'Pause',
    rhythmHint1:
      'Zähle den Grundschlag weiter. Tippe nur beim Beginn einer Note, nicht für ihre gesamte Dauer. Pausen haben eine Dauer, aber keinen Anschlag.',
    rhythmHint2:
      'Dieser Takt enthält {{onsets}}. Halte {{beats}} im Wert {{beatOf}} bei {{bpm}} Schlägen pro Minute.',
    rhythmOnsetCount_one: '{{count}} Notenanfang',
    rhythmOnsetCount_other: '{{count}} Notenanfänge',
    rhythmSteadyBeatCount_one: '{{count}} gleichmäßigen Grundschlag',
    rhythmSteadyBeatCount_other: '{{count}} gleichmäßige Grundschläge',
    choiceHint2: 'Grenze deine Wahl auf diese beiden Antworten ein: {{candidates}}.',
    meterHint1:
      'Der Zähler gibt die Zahl der Einheiten an; der Nenner ihren Notenwert. Bei 6/8, 9/8 und 12/8 gehören jeweils drei Achtel zu einem Grundschlag.',
    meterHint2: 'Gruppiere die Einheiten so: {{groups}}. Jede Gruppe bildet einen Grundschlag.',
    rhythmReady: 'Bereit zum Einzählen.',
    rhythmMode: 'Rhythmusmodus',
    rhythmMode_practice: 'Üben',
    rhythmMode_test: 'Prüfungsdurchlauf',
    rhythmPracticeIntro:
      'Übe den $t(glossary:measure_one) ohne Wertung, gern langsamer. Üben zählt als Hilfe für diese Aufgabe.',
    rhythmPracticeTempo: '{{bpm}} BPM ({{percent}} %)',
    rhythmSlower: 'Langsamer −5',
    rhythmFaster: 'Schneller +5',
    rhythmLoopOn: 'Schleife an',
    rhythmLoopOff: 'Schleife aus',
    rhythmMetronomeTitle: 'Metronom beim Üben',
    rhythmMetronome: 'Metronom: {{mode}}',
    rhythmMetronome_off: 'Aus',
    'rhythmMetronome_count-in': 'Nur Einzählen',
    rhythmMetronome_through: 'Durchgehend',
    rhythmPracticeBegin: 'Übung starten',
    rhythmPracticeStop: 'Übung stoppen',
    rhythmPracticeFinished: 'Übungsrunde beendet. Du kannst erneut üben oder zur Prüfung wechseln.',
    rhythmPracticeFeedback_one:
      'Runde {{round}}: {{matched}} von {{total}} Einsätzen getroffen, {{extras}} zusätzlicher Anschlag. Ohne Wertung.',
    rhythmPracticeFeedback_other:
      'Runde {{round}}: {{matched}} von {{total}} Einsätzen getroffen, {{extras}} zusätzliche Anschläge. Ohne Wertung.',
    rhythmPreparing: 'Klang wird vorbereitet …',
    rhythmCountIn: 'Einzählen: {{current}} von {{count}}',
    rhythmRecording: 'Aufnahme: {{current}} von {{count}} Grundschlägen',
    rhythmFinished: 'Aufnahme vollständig. Du kannst sie prüfen oder neu aufnehmen.',
    rhythmBegin: 'Einzählen und aufnehmen',
    rhythmRetry: 'Neu aufnehmen',
    rhythmCancel: 'Aufnahme abbrechen',
    rhythmTap: 'Jetzt tippen',
    rhythmTapHint: 'Tippe bei jedem Notenanfang auf die Taste. Gedrückthalten zählt einmal.',
    rhythmTapKeysHint:
      'Tippe bei jedem Notenanfang auf die Taste oder drücke die Leertaste. Gedrückthalten zählt einmal.',
    rhythmTapCount_one: '{{count}} Anschlag aufgenommen.',
    rhythmTapCount_other: '{{count}} Anschläge aufgenommen.',
    rhythmTaps_one: '{{count}} Anschlag',
    rhythmTaps_other: '{{count}} Anschläge',
    rhythmWindow: 'Getroffen ist, was höchstens {{tolerance}} ms neben dem Notenanfang liegt.',
    rhythmPreview: 'Rhythmus als Beispiel anhören',
    rhythmTarget: 'Notenanfang {{index}}',
    rhythmExact: 'genau getroffen',
    rhythmEarly: 'getroffen, {{offset}} ms früher',
    rhythmLate: 'getroffen, {{offset}} ms später',
    rhythmMiss: 'nicht getroffen',
    rhythmExtras: 'Zusätzliche Anschläge: {{times}} ms.',
    rhythmLaneNotes: 'Noten',
    rhythmLaneClicks: 'Klicks',
    rhythmLaneTaps: 'Du',
    rhythmLatency:
      'Gemeldete Audio-Verzögerung: {{latency}} ms; beim Messen deiner Anschläge berücksichtigt.',
    chordStart: 'Akkorde erkennen und schreiben',
    harmonyStart: 'Harmonik und Diktat üben',
    harmonyIntro:
      'Kadenzen hören, Stufen bestimmen und kurze Melodien und Rhythmen nach Gehör eingeben.',
    type_CADENCE_IDENTIFY: 'Kadenz erkennen',
    type_FUNCTION_ANALYSIS: 'Stufe bestimmen',
    type_FUNCTION_ANALYSIS_function: 'Funktion bestimmen',
    type_MELODY_DICTATION: 'Melodiediktat',
    type_RHYTHM_DICTATION: 'Rhythmusdiktat',
    question_CADENCE_IDENTIFY: 'Höre die Akkordfolge in {{key}}. Wie endet sie?',
    question_FUNCTION_ANALYSIS: 'Welche Stufe hat dieser Akkord in {{key}}?',
    question_FUNCTION_ANALYSIS_function: 'Welche Funktion hat dieser Akkord in {{key}}?',
    question_MELODY_DICTATION:
      'Höre die Melodie und gib {{count}} Töne in der gehörten Reihenfolge ein. Der erste Ton ist C.',
    question_RHYTHM_DICTATION:
      'Höre den Rhythmus und gib die {{count}} Notenwerte in der gehörten Reihenfolge ein.',
    cadence_authentic: 'Ganzschluss (V–I)',
    cadence_plagal: 'Plagalschluss (IV–I)',
    cadence_half: 'Halbschluss (I–V)',
    cadence_deceptive: 'Trugschluss (V–vi)',
    cadenceExplanation: 'In {{key}} endet die Folge mit {{answer}}.',
    functionExplanation: 'Der Akkord gehört in {{key}} zu {{answer}}.',
    dictationExplanation: 'Gehörte Folge: {{answer}}.',
    harmonyHint1_CADENCE_IDENTIFY:
      'Zuerst erklingt der Grundakkord der Tonart als Bezug. Achte danach auf den letzten Akkord der Folge: Klingt er abgeschlossen oder offen?',
    harmonyHint2_CADENCE_IDENTIFY:
      'Ein $t(glossary:cadenceAuthentic) geht von V nach I, ein $t(glossary:cadencePlagal) von IV nach I, ein $t(glossary:cadenceHalf) endet auf V und ein $t(glossary:cadenceDeceptive) führt von V nach vi.',
    harmonyHint1_FUNCTION_ANALYSIS:
      'Bestimme zuerst den $t(glossary:root_one) des Akkords im Notenbild und nenne seinen Namen.',
    harmonyHint2_FUNCTION_ANALYSIS:
      'Zähle von der Tonika der genannten Tonart die Stufen der Tonleiter bis zum Grundton des Akkords; die Tonika ist Stufe I.',
    harmonyHint2_FUNCTION_ANALYSIS_function:
      'Zähle vom Grundton der Tonart bis zum $t(glossary:root_one) des Akkords und leite aus seiner Stufe die Funktion ab. Die erste Stufe entspricht der Tonika, die vierte der Subdominante und die fünfte der Dominante. Die zweite Stufe entspricht der Subdominantparallele, die sechste der Tonikaparallele.',
    harmonyHint1_MELODY_DICTATION:
      'Höre die Melodie in kleinen Stücken und achte bei jedem Ton, ob er steigt, fällt oder gleich bleibt.',
    harmonyHint2_MELODY_DICTATION:
      'Bestimme jeden Ton als Schritt oder Sprung vom vorigen Ton. Der erste Ton ist C.',
    harmonyHint1_RHYTHM_DICTATION:
      'Zähle beim Hören einen gleichmäßigen Grundschlag mit und achte darauf, wie viele Anschläge zwischen den Schlägen liegen.',
    harmonyHint2_RHYTHM_DICTATION:
      'Die Notenwerte füllen zusammen genau einen $t(glossary:measure_one); vergleiche lange und kurze Töne.',
    dictationProgress: '{{count}} von {{total}} Noten gesetzt',
    dictationUndo: 'Letzte Note entfernen',
    dictationHint_MELODY_DICTATION: 'Spiele nach, was du gehört hast. Jede Taste setzt eine Note.',
    dictationHint_RHYTHM_DICTATION: 'Tippe für jeden Ton an, wie lange er klingt.',
    dictationDone: 'Prüfe deine Antwort oder nimm die letzte Note wieder weg.',
    dictationValues: 'Notenwerte',
    dictationScore: 'Deine Noten',
    chordIntro:
      'Neun Aufgaben: Dur-, Moll-, verminderte und übermäßige Dreiklänge mit Umkehrungen schreiben, im Notenbild erkennen und nach Gehör bestimmen.',
    type_CHORD_BUILD: '$t(glossary:chord_other) schreiben',
    type_CHORD_IDENTIFY: '$t(glossary:chord_other) erkennen',
    question_CHORD_BUILD:
      'Schreibe diesen $t(glossary:chord_one) in enger Lage: {{name}}. Der $t(glossary:bassNote_one) {{bass}} ist vorgegeben; ergänze die zwei weiteren Töne.',
    question_CHORD_BUILD_SEVENTH:
      'Schreibe diesen Septakkord in enger Lage: {{name}}. Der Basston {{bass}} ist vorgegeben; ergänze die drei weiteren Töne.',
    question_CHORD_IDENTIFY:
      'Welchen $t(glossary:chord_one) siehst du? Bestimme den $t(glossary:root_one), die Art und die $t(glossary:inversion_one).',
    question_CHORD_AURAL:
      'Du hörst zuerst den $t(glossary:root_one) {{root}}, dann den $t(glossary:triad_one). Welche Art und $t(glossary:inversion_one) hörst du?',
    chordRootPositionOption: '{{name}} in $t(glossary:rootPosition)',
    question_CHORD_AURAL_ROOT:
      'Du hörst zuerst den $t(glossary:root_one) {{root}}, dann den $t(glossary:triad_one) in Grundstellung. Welche Art hörst du?',
    question_CHORD_AURAL_SEVENTH:
      'Du hörst zuerst den Grundton {{root}}, dann den Septakkord. Welche Art und Umkehrung hörst du?',
    chordExplanation:
      '{{name}}: {{notes}}. Vom $t(glossary:root_one) {{root}} aus liegen {{third}} und {{fifth}}. Der $t(glossary:bassNote_one) ist {{bass}}; daraus folgt {{inversion}}. Beim Schreiben zählen die vollständigen Töne einschließlich Vorzeichen und Oktave. Enge Lage bedeutet: Über dem Basston stehen die übrigen Akkordtöne in ihren nächsthöheren Lagen.',
    chordSeventhExplanation:
      '{{name}}: {{notes}}. Vom Grundton {{root}} aus liegen {{third}}, {{fifth}}{{extension}}. Der Basston ist {{bass}}; daraus folgt {{inversion}}. Beim Schreiben zählen vollständige Töne mit Vorzeichen und Oktave.',
    chordIdentifyExplanation:
      '{{name}}: {{notes}}. Vom $t(glossary:root_one) {{root}} aus liegen {{third}} und {{fifth}}. Der $t(glossary:bassNote_one) ist {{bass}}; daraus folgt {{inversion}}. Enge Lage bedeutet: Über dem Basston stehen die übrigen Akkordtöne in ihren nächsthöheren Lagen.',
    chordSeventhIdentifyExplanation:
      '{{name}}: {{notes}}. Vom Grundton {{root}} aus liegen {{third}}, {{fifth}}{{extension}}. Der Basston ist {{bass}}; daraus folgt {{inversion}}.',
    chordHint1:
      'Ordne die drei Stammtöne gedanklich in Terzschichtung. Der unterste Ton dieser Schichtung ist der $t(glossary:root_one). Vergleiche ihn mit dem tatsächlich tiefsten Ton: Grundton, Terz oder Quinte im Bass bestimmen die $t(glossary:rootPosition) oder $t(glossary:inversion_one).',
    chordSeventhHint1:
      'Ordne vier Akkordtöne in Terzschichtung. Grundton, Terz, Quinte oder Septime im Bass bestimmen die Umkehrung.',
    chordHint2:
      'Der $t(glossary:root_one) ist {{root}}. Von dort brauchst du eine {{third}} und eine {{fifth}}. Der vorgegebene oder gehörte $t(glossary:bassNote_one) {{bass}} zeigt dir die $t(glossary:inversion_one); die übrigen Akkordtöne stehen möglichst nah darüber.',
    chordSeventhHint2:
      'Der Grundton ist {{root}}. Bestimme {{third}}, {{fifth}}{{extension}}. Der Basston {{bass}} zeigt die Umkehrung; setze die restlichen Töne möglichst nah darüber.',
    chordAuralHint1:
      'Merke dir den ersten einzelnen Ton als $t(glossary:root_one). Höre danach auf den tiefsten Akkordton: Vergleiche ihn mit dem Bezugston, auch über Oktaven hinweg. Grundton, Terz oder Quinte im Bass bestimmen die $t(glossary:inversion_one). Die Abstände zwischen den Tönen bestimmen die Dreiklangart.',
    chordSeventhAuralHint1:
      'Merke dir den ersten Ton als Grundton. Höre dann auf den Basston und die Septime des Akkords. Vergleiche Grundton, Terz, Quinte und Septime, um die Umkehrung zu bestimmen.',
    chordPreview: 'Dein $t(glossary:chord_one)',
    chordSelectTone: 'Akkordton zur Bearbeitung wählen',
    chordTone: 'Ton {{index}}',
    chordToneEmpty: 'noch nicht gesetzt',
    chordFilled: '{{count}} von 2 Antworttönen gesetzt.',
    chordFilledSeventh: '{{count}} von 3 Antworttönen gesetzt.',
    chordInputHint: 'Setze den gewählten Ton in den rechten $t(glossary:measure_one).',
    tonalityStart: 'Tonleitern und Tonarten üben',
    tonalityIntro:
      'Zwölf Aufgaben: Dur- und Molltonleitern erkennen und schreiben, Tonartvorzeichnungen bestimmen und selbst aufbauen.',
    type_SCALE_BUILD: '$t(glossary:scale_other) schreiben',
    type_SCALE_IDENTIFY: '$t(glossary:scale_other) erkennen',
    type_KEYSIG_BUILD: '$t(glossary:keySignature_other) aufbauen',
    type_KEYSIG_IDENTIFY: '$t(glossary:keySignature_other) erkennen',
    question_SCALE_BUILD:
      'Schreibe die {{scale}} {{direction}} ab {{tonic}}, über eine Oktave mit acht Tönen. Der erste Ton ist vorgegeben.',
    scaleNoun_major: 'Durtonleiter',
    scaleNoun_naturalMinor: 'natürliche Molltonleiter',
    scaleNoun_harmonicMinor: 'harmonische Molltonleiter',
    scaleNoun_melodicMinor: 'melodische Molltonleiter',
    question_SCALE_IDENTIFY:
      'Welche Tonleiterart siehst du? Die Folge beginnt auf {{tonic}} und geht {{direction}}.',
    question_KEYSIG_BUILD:
      'Baue die $t(glossary:keySignature_one) für {{key}}. Wähle die Vorzeichentöne in der üblichen Notationsreihenfolge.',
    question_KEYSIG_IDENTIFY:
      'Welche Tonart in {{mode}} gehört zu dieser $t(glossary:keySignature_one)? Das Tongeschlecht ist vorgegeben.',
    scaleAscending: 'aufwärts',
    scaleDescending: 'abwärts',
    scaleExplanation:
      'Die {{scale}} {{direction}} ab {{tonic}}: {{notes}}. Die Abstände, gezählt als $t(glossary:semitone_other), sind {{pattern}}. Reihenfolge, Schreibweise und Oktavlage gehören zur Antwort.',
    melodicDescending:
      'In der klassischen Lehre wird melodisches Moll abwärts wie natürliches Moll geschrieben. Die sechste und siebte Stufe sind dabei nicht erhöht.',
    scaleHint1:
      'Gehe die sieben Stammtöne in der gefragten Richtung durch. Ton 8 ist der Anfangston in der nächsten Oktave. Bestimme danach die Vorzeichen.',
    scaleHint2:
      'Vergleiche die Tonabstände: {{pattern}}. Jede Zahl zählt $t(glossary:semitone_other). Achte darauf, jeden Stammton in der passenden Oktave genau einmal zu schreiben, bevor du den Oktavton ergänzt.',
    signatureEmpty: 'keine Vorzeichen',
    signatureCount: '{{count}} {{sign}}',
    signatureExplanation:
      '{{key}} hat {{signature}}. Die Reihenfolge lautet: {{notes}}. Dur und die zugehörige natürliche Molltonart teilen dieselbe Vorzeichnung; das vorgegebene Tongeschlecht bestimmt hier die Antwort.',
    signatureDescription:
      '$t(glossary:keySignature_one): {{signature}}. Vorzeichentöne in Reihenfolge: {{notes}}.',
    signatureHint1:
      'Kreuz-Reihenfolge: {{sharps}}. b-Reihenfolge: {{flats}}. Beginne immer am Anfang der jeweiligen Reihe.',
    signatureHint2:
      'Die gesuchte Vorzeichnung hat {{signature}}. Lies beziehungsweise schreibe diese Töne am Anfang der passenden Vorzeichenreihe.',
    scaleDegree: 'Ton {{index}}',
    scaleSelectDegree: 'Ton zum Bearbeiten auswählen',
    scaleInputHint: 'Setze die Töne 2 bis 8 ins $t(glossary:staff_one).',
    scaleFilled: '{{count}} von 7 Antworttönen gesetzt.',
    signatureInput: 'Vorzeichen wählen',
    signatureSharp: '$t(glossary:sharp_one)',
    signatureFlat: '$t(glossary:flat_one)',
    signatureAppend: '{{note}} hinzufügen',
    signatureNoAccidentals: 'Keine Vorzeichen',
    signatureRemoveLast: 'Letztes Vorzeichen entfernen',
    signatureEntered: 'Deine Vorzeichenfolge: {{notes}}',
    signatureNothingEntered: 'Noch keine Vorzeichenfolge eingegeben.',
    constructionIntro:
      'Setze Noten, finde Tasten und baue Intervalle. Neun Aufgaben mit Hinweisen und erklärten Lösungen.',
    type_NOTE_PLACE: 'Noten setzen',
    type_KEY_FIND: 'Tasten finden',
    type_INTERVAL_BUILD: 'Intervalle aufbauen',
    question_NOTE_PLACE:
      'Schreibe {{note}} in das leere Notensystem. Achte auf Vorzeichen und Oktavlage.',
    question_KEY_FIND: 'Finde die Taste für {{note}}. Achte auf die Oktavlage.',
    question_KEY_FIND_name: 'Finde die Taste für {{note}}.',
    question_KEY_FIND_score:
      'Spiele die notierte Note auf der $t(glossary:keyboard_one). Achte auf den Tonnamen und die $t(glossary:octave_one).',
    question_INTERVAL_BUILD:
      'Schreibe den zweiten Ton: {{interval}} von {{from}} aus. Setze ihn in den leeren zweiten Takt.',
    intervalAscending: '{{interval}} aufwärts',
    writtenPitch:
      'Die vollständige Antwort ist {{note}}. Stammton, Vorzeichen und Oktavlage müssen stimmen; ein gleich klingender Ton mit anderer Schreibweise zählt hier nicht.',
    keyExplanation:
      'Die gesuchte Taste klingt als {{note}}. Gehe vom Stammton {{natural}} in derselben Oktave aus. {{alteration}} Gleich klingende Schreibweisen gehören zur selben Taste; eine andere Oktave zählt nicht.',
    keyNameExplanation:
      'Die gesuchte Taste klingt als {{note}}. Im gezeigten Ausschnitt gibt es den $t(glossary:naturalNote_one) {{natural}} nur einmal. Gehe von dort aus. {{alteration}} Gleich klingende Schreibweisen gehören zur selben Taste.',
    keyHint1:
      'Suche die Zweiergruppen der schwarzen Tasten: C liegt direkt links davon, D zwischen den beiden schwarzen Tasten. Zähle von dort bis zum gesuchten Stammton in der angegebenen Oktave.',
    keyNameHint1:
      'Suche die $t(glossary:twoBlackKeys_other): C liegt direkt links davon, D zwischen den beiden schwarzen Tasten. Zähle von dort bis zum gesuchten $t(glossary:naturalNote_one) im gezeigten Ausschnitt.',
    keyScoreHint1:
      'Lies zuerst den $t(glossary:clef_one) und die Position der Note, einschließlich der $t(glossary:ledgerLine_other). Bestimme dann den vollständigen Tonnamen. Nimm auf der $t(glossary:keyboard_one) ein C als Bezug und bestimme, ob dein Ton genau dort, darüber oder darunter liegt.',
    keyHint2_natural:
      'Gesucht ist die weiße Taste {{natural}}. C liegt direkt links neben einer Zweiergruppe schwarzer Tasten, F direkt links neben einer Dreiergruppe. Zähle von dort die weißen Tasten ab.',
    keyScoreHint2_natural:
      'C liegt direkt links neben einer Zweiergruppe schwarzer Tasten, F direkt links neben einer Dreiergruppe. Zähle von dort die weißen Tasten bis zum gelesenen Ton und achte auf die Oktavlage.',
    keyScoreHint2:
      'Suche zuerst die weiße Taste des gelesenen Stammtons. {{alteration}} Jeder Schritt zur unmittelbar benachbarten Taste ist ein Halbtonschritt, auch zwischen E und F sowie H und C.',
    keyHint2:
      'Suche zuerst {{natural}}. {{alteration}} Jeder Schritt zur unmittelbar benachbarten Taste ist ein Halbtonschritt, auch zwischen E und F sowie H und C.',
    buildHint2:
      'Der Klangabstand ist {{distance}}. Zähle zuerst die Stammtöne in der gefragten Richtung, einschließlich des Anfangstons. Passe dann, falls nötig, das Vorzeichen des Zieltons an.',
    inputSolution: 'So sieht die Lösung aus',
    staffInputHint: 'Setze die Note in den leeren $t(glossary:measure_one).',
    staffMoveHint: 'Zum Verschieben ziehen.',
    staffMoveKeysHint: 'Zum Verschieben ziehen oder die Pfeiltasten benutzen.',
    notePlaced: 'Note gesetzt.',
    back: 'Zurück zu den Übungen',
    question_NOTE_NAME: 'Wie heißt diese Note? Wähle den Namen ohne Oktavlage.',
    question_NOTE_NAME_octave:
      'Wie heißt die notierte Note einschließlich ihrer $t(glossary:octave_one)?',
    question_INTERVAL_IDENTIFY_VISUAL:
      'Welches $t(glossary:interval_one) siehst du zwischen den beiden Tönen?',
    question_INTERVAL_IDENTIFY_AURAL:
      'Welches $t(glossary:interval_one) hörst du zwischen den beiden Tönen?',
    type_NOTE_NAME: 'Notennamen',
    type_INTERVAL_IDENTIFY_VISUAL: 'Intervalle lesen',
    type_interval_number: 'Intervallnummer zählen',
    type_interval_direction: 'Richtung lesen',
    type_interval_motion: 'Wiederholung, Schritt oder Sprung',
    type_interval_semitones: 'Halbtöne zählen',
    type_interval_quality: 'Intervallqualität bestimmen',
    type_interval_perfect: 'Reine Intervalle prüfen',
    question_interval_semitones:
      'Wie viele Halbtöne liegen zwischen den beiden notierten Tonhöhen? Zähle auf der Klaviatur die Übergänge zwischen benachbarten Tasten. Die Starttaste zählt als 0.',
    question_interval_quality:
      'Wie heißt das notierte Intervall vollständig? Prüfe die Intervallnummer und den Abstand in Halbtönen.',
    question_interval_perfect:
      'Ist das notierte Intervall eine reine Quarte, reine Quinte oder reine Oktave? Prüfe Nummer und Halbtonabstand.',
    intervalPerfectYes: 'Ja, ein reines Intervall',
    intervalPerfectNo: 'Nein, hier kein reines Intervall',
    intervalReadingExplanation_semitones:
      '{{from}} → {{to}}: Abstand {{distance}}. Gezählt werden Übergänge zwischen unmittelbar benachbarten Tasten, auch über schwarze Tasten. Die Starttaste zählt als 0; zwei gleiche Tonhöhen haben Abstand 0.',
    intervalReadingExplanation_quality:
      '{{from}} → {{to}}: Stammtonfolge {{path}}, Intervallnummer {{count}}, Klangabstand {{distance}}. Nummer und Abstand zusammen ergeben eine {{answer}}.',
    intervalReadingExplanation_perfect:
      '{{from}} → {{to}}: Intervallnummer {{count}}, Klangabstand {{distance}}. Eine reine Quarte hat 5, eine reine Quinte 7 und eine reine Oktave 12 Halbtöne. Nummer und Abstand müssen zusammenpassen. Antwort: {{answer}}.',
    intervalReadingHint_semitones_1:
      'Beginne bei der ersten markierten Taste mit 0. Jeder Übergang zur nächsten Taste zählt 1, unabhängig von der Tastenfarbe.',
    intervalReadingHint_semitones_2:
      'Zwischen E und F sowie H und C liegt keine schwarze Taste: ein Halbton. Bei den anderen benachbarten weißen Tasten liegt eine schwarze dazwischen: zwei Halbtöne.',
    intervalReadingHint_quality_1:
      'Zähle zuerst die Stammtonpositionen einschließlich Start und Ziel. Ermittle dann den Halbtonabstand beider Tonhöhen.',
    intervalReadingHint_perfect_1:
      'Eine vierte oder fünfte Stammtonposition allein reicht nicht. Prüfe zusätzlich die Anzahl der Halbtöne.',
    intervalReadingHint_perfect_2:
      'Vergleiche Nummer und Abstand: Quarte 4 mit 5 Halbtönen, Quinte 5 mit 7, Oktave 8 mit 12. Ein Abstand von 6 Halbtönen erfüllt keine dieser Bedingungen.',
    question_interval_number:
      'Welche Intervallnummer haben die beiden notierten Töne? Zähle die Stammtöne einschließlich beider Endtöne.',
    question_interval_direction:
      'Wie bewegt sich die Tonhöhe vom ersten zum zweiten notierten Ton?',
    question_interval_motion:
      'Ist die Folge eine Tonwiederholung, ein Tonschritt oder ein Tonsprung?',
    intervalNumberOption: '{{number}} · {{name}}',
    intervalNumber1: '$t(glossary:unison_one)',
    intervalNumber2: '$t(glossary:second_one)',
    intervalNumber3: '$t(glossary:third_one)',
    intervalNumber4: '$t(glossary:fourth_one)',
    intervalNumber5: '$t(glossary:fifth_one)',
    intervalNumber6: '$t(glossary:sixth_one)',
    intervalNumber7: '$t(glossary:seventh_one)',
    intervalNumber8: '$t(glossary:octave_one)',
    intervalDirectionUp: 'Aufwärts',
    intervalDirectionDown: 'Abwärts',
    intervalDirectionSame: 'Gleiche Tonhöhe',
    intervalMotionRepeat: '$t(glossary:noteRepetition_one)',
    intervalMotionStep: '$t(glossary:melodicStep_one)',
    intervalMotionLeap: '$t(glossary:melodicLeap_one)',
    intervalReadingExplanation_number:
      '{{from}} → {{to}}: {{path}}. Beide Endpositionen gehören zur Zählung. Anzahl der Stammtonpositionen: {{count}}. Antwort: {{answer}}.',
    intervalReadingExplanation_number_unison:
      '{{from}} → {{to}}: Beide Töne stehen auf derselben Position; sie zählt einmal. Antwort: {{answer}}.',
    intervalReadingExplanation_direction:
      '{{from}} → {{to}}: Vergleiche die senkrechten Positionen der beiden Notenköpfe von links nach rechts. Antwort: {{answer}}.',
    intervalReadingExplanation_motion:
      '{{from}} → {{to}}: {{path}}. Intervallnummer {{count}}. Eine Prime ist eine Tonwiederholung, eine Sekunde ein Tonschritt; ab der Terz ist es ein Tonsprung. Antwort: {{answer}}.',
    intervalReadingHint_number_1:
      'Beginne beim ersten Ton mit 1. Jede nächste Linie oder jeder nächste Zwischenraum führt zur nächsten Zahl.',
    intervalReadingHint_number_2:
      'Zähle auch den Zielton mit. Zwei gleiche natürliche Tonhöhen bilden eine Prime mit der Nummer 1.',
    intervalReadingHint_direction_1:
      'Lies zuerst den linken, dann den rechten Notenkopf. Vergleiche ihre Höhe im System.',
    intervalReadingHint_direction_2:
      'Ein höherer zweiter Notenkopf bedeutet aufwärts, ein tieferer abwärts. Dieselbe Position bedeutet hier dieselbe Tonhöhe.',
    intervalReadingHint_motion_1:
      'Prüfe zuerst, ob beide Notenköpfe auf derselben Position liegen. Sonst zähle die Stammtonpositionen dazwischen mit.',
    intervalReadingHint_motion_2:
      'Dieselbe Tonhöhe ist eine Wiederholung; die unmittelbar nächste Stammtonposition ist ein Schritt. Werden Positionen übersprungen, ist es ein Sprung.',
    type_INTERVAL_IDENTIFY_AURAL: 'Intervalle hören',
    progress: 'Aufgabe {{current}} von {{total}}',
    progressLabel: 'Fortschritt des Übungssatzes',
    answers: 'Antwort auswählen',
    next: 'Weiter',
    finish: 'Ergebnis ansehen',
    play: 'Töne anhören',
    replay: 'Noch einmal hören',
    stop: 'Wiedergabe stoppen',
    audioError:
      'Der Klang konnte nicht gestartet werden. Versuche es noch einmal oder überspringe die Hörfragen.',
    noHearing: 'Gerade nicht hören',
    hearingPaused:
      'Hörfragen werden in diesem Übungssatz übersprungen. Mit Kopfhörern kannst du sie beim nächsten Übungssatz wieder üben.',
    headphones: 'Höre die Töne vor deiner Antwort an. Kopfhörer helfen in einer lauten Umgebung.',
    hint: 'Hinweis {{level}}',
    solution: 'Lösung erklären',
    assisted: 'Mit Hinweis beantwortet',
    hintHeading: 'Dein Hinweis',
    complete: 'Übungssatz beendet',
    summary: '{{correct}} von {{answered}} Antworten richtig.',
    independent_one: '{{count}} Antwort ohne Hinweis richtig.',
    independent_other: '{{count}} Antworten ohne Hinweis richtig.',
    assistedSummary_one: '{{count}} Aufgabe mit Hinweis beantwortet.',
    assistedSummary_other: '{{count}} Aufgaben mit Hinweis beantwortet.',
    skippedSummary_one: '{{count}} Hörfrage übersprungen; sie zählt nicht als Fehler.',
    skippedSummary_other: '{{count}} Hörfragen übersprungen; sie zählen nicht als Fehler.',
    noAnswers:
      'Du hast die Hörfragen übersprungen. Starte einen neuen Übungssatz, wenn du wieder hören kannst.',
    unknownAnswer: 'Unbekannte Antwort',
    up: 'nach oben',
    down: 'nach unten',
    atReference: 'Die Note liegt genau auf dieser Linie.',
    noteSteps_one: 'Von dort gehst du {{count}} Stammtonschritt {{direction}}.',
    noteSteps_other: 'Von dort gehst du {{count}} Stammtonschritte {{direction}}.',
    noteExplanation:
      'Im {{clef}} liegt {{reference}} auf Linie {{line}} von unten. {{steps}} {{alteration}} Die Note heißt {{answer}}.',
    alter_0: 'Ohne $t(glossary:accidental_one) bleibt der Stammton unverändert.',
    alter_1: 'Das $t(glossary:sharp_one) erhöht den Stammton um einen $t(glossary:semitone_one).',
    alter_2:
      'Das $t(glossary:doubleSharp_one) erhöht den Stammton um zwei $t(glossary:semitone_other).',
    'alter_-1':
      'Das $t(glossary:flat_one) erniedrigt den Stammton um einen $t(glossary:semitone_one).',
    'alter_-2':
      'Das $t(glossary:doubleFlat_one) erniedrigt den Stammton um zwei $t(glossary:semitone_other).',
    diatonicCount_one: '{{count}} Stammton',
    diatonicCount_other: '{{count}} Stammtöne',
    halfSteps_one: '{{count}} $t(glossary:semitone_one)',
    halfSteps_other: '{{count}} $t(glossary:semitone_other)',
    intervalExplanation:
      '{{from}} → {{to}}: {{diatonic}} einschließlich beider Töne gezählt; Klangabstand: {{distance}}. Das Intervall heißt {{answer}}.',
    noteHint1:
      'Beginne beim $t(glossary:clef_one). Zähle Linien und Zwischenräume, bevor du das $t(glossary:accidental_one) liest.',
    // M5-K6 N-1d: Noten ohne Versetzungszeichen erwähnen keines.
    noteHint1_natural:
      'Beginne beim $t(glossary:clef_one). Zähle die Linien und Zwischenräume bis zur Note.',
    placeHint1:
      'Beginne beim $t(glossary:clef_one). Suche die Linie oder den Zwischenraum für den Stammton in der verlangten Lage und setze danach das $t(glossary:accidental_one).',
    placeHint1_natural:
      'Beginne beim $t(glossary:clef_one). Suche die Linie oder den Zwischenraum für den Ton in der verlangten Lage.',
    noteHint2:
      '{{reference}} liegt auf Linie {{line}} von unten. Jede nächste Linie oder jeder nächste Zwischenraum führt zum nächsten Stammton.',
    visualHint1:
      'Zähle zuerst die Stammtöne einschließlich beider Endtöne. Bestimme danach den Klangabstand; die Schreibweise gehört zur Lösung.',
    auralHint1:
      'Höre die beiden Töne noch einmal. Vergleiche den Klangabstand mit den Intervallen, die du schon kennst.',
    notationDescription: '{{clef}}. {{notes}}',
    positionBottom: 'Ton {{index}} liegt auf der untersten Linie. {{alteration}}',
    positionSteps: 'Ton {{index}}: Beginne auf der untersten Linie. {{steps}} {{alteration}}',
  },
  diagnosis: {
    title: 'Der Unterschied zu deiner Antwort',
    listenHint: 'Höre beide Fassungen nacheinander und achte auf den Unterschied.',
    playChosen: 'Deine Antwort: {{answer}}',
    playCorrect: 'Richtig: {{answer}}',
    noteAccidental:
      'Der $t(glossary:naturalNote_one) stimmt. Achte auf das $t(glossary:accidental_one): Deine Antwort war {{chosen}}, richtig ist {{correct}}.',
    noteOctave:
      'Der Tonname stimmt, aber nicht die $t(glossary:octaveRegister_one): Deine Antwort war {{chosen}}, richtig ist {{correct}}.',
    noteClef:
      'An dieser Stelle steht im $t(glossary:trebleClef_one) {{chosen}}. Hier gilt aber der $t(glossary:bassClef_one), deshalb heißt die Note {{correct}}.',
    noteNeighbour:
      'Das war knapp: {{chosen}} liegt direkt neben {{correct}}. Zähle $t(glossary:staffLine_other) und $t(glossary:staffSpace_other) einzeln ab.',
    noteThird:
      '{{chosen}} und {{correct}} liegen zwei Stammtonschritte auseinander. Von einer $t(glossary:staffLine_one) zur nächsten sind es immer zwei Schritte, denn dazwischen liegt ein $t(glossary:staffSpace_one).',
    noteOnClefLine:
      'Diese $t(glossary:staffLine_one) legt der Schlüssel selbst fest. Hier steht {{correct}}. Merke sie dir als Ausgangspunkt für alle anderen Noten.',
    noteFromTreble:
      'Im $t(glossary:trebleClef_one) gehört die zweite $t(glossary:staffLine_one) von unten zum G. Gehe von dort über jede Linie und jeden $t(glossary:staffSpace_one): {{path}}. Hier steht {{correct}}.',
    noteFromBass:
      'Im $t(glossary:bassClef_one) gehört die zweite $t(glossary:staffLine_one) von oben zum F. Gehe von dort über jede Linie und jeden $t(glossary:staffSpace_one): {{path}}. Hier steht {{correct}}.',
    numberShort:
      'Deine Zahl ist um eins zu klein. Bei der Intervallnummer zählen der erste und der letzte Ton beide mit.',
    numberLong:
      'Deine Zahl ist um eins zu groß. Beginne beim ersten Ton mit eins und zähle jeden $t(glossary:naturalNote_one) genau einmal.',
    semitonesShort:
      'Deine Zahl ist um eins zu klein. Zähle nach der Starttaste jede weitere Taste, auch die schwarzen und die Zieltaste.',
    semitonesLong:
      'Deine Zahl ist um eins zu groß. Zähle die Schritte von Taste zu Taste; die Starttaste selbst ist noch kein Schritt.',
    auralLarger:
      'Das gehörte $t(glossary:interval_one) ist um {{difference}} größer als deine Antwort. {{chosen}}: {{chosenDistance}}. {{correct}}: {{correctDistance}}.',
    auralSmaller:
      'Das gehörte $t(glossary:interval_one) ist um {{difference}} kleiner als deine Antwort. {{chosen}}: {{chosenDistance}}. {{correct}}: {{correctDistance}}.',
    intervalQuality:
      'Die Intervallnummer stimmt. Der Unterschied liegt im Abstand. {{chosen}}: {{chosenDistance}}. {{correct}}: {{correctDistance}}.',
    intervalSpelling:
      'Beide Namen klingen gleich ({{correctDistance}}). Hier entscheidet die Schreibweise: Von {{from}} bis {{to}} zählst du {{count}}, zu deiner Antwort gehören {{chosenCount}}.',
    intervalNumber:
      'Zähle zuerst die $t(glossary:naturalNote_other), beide Töne mitgezählt: Von {{from}} bis {{to}} zählst du {{count}}, zu deiner Antwort gehören {{chosenCount}}.',
    chordInversion:
      '$t(glossary:root_one) und Akkordart stimmen. Der Unterschied liegt im tiefsten Ton: Bei deiner Antwort wäre es {{chosen}}, hier ist es {{correct}}.',
    chordTones:
      'Der $t(glossary:root_one) stimmt. Vergleiche die übrigen Töne: Zu deiner Antwort gehört {{chosen}}, richtig ist {{correct}}.',
    chordBassAsRoot:
      '{{chosen}} ist hier der tiefste Ton, aber nicht der $t(glossary:root_one). Schichte die Töne in $t(glossary:third_other), dann beginnt der $t(glossary:chord_one) mit {{correct}}.',
    chordRoot:
      'Suche zuerst den $t(glossary:root_one): Schichte die Töne in $t(glossary:third_other). Unten steht dann {{correct}}, nicht {{chosen}}.',
    buildAccidental:
      'Der $t(glossary:naturalNote_one) sitzt richtig. Achte auf das $t(glossary:accidental_one): Du hast {{chosen}} gesetzt, richtig ist {{correct}}.',
    buildDuplicate: 'Ein Ton ist doppelt gesetzt. Es fehlt noch {{correct}}.',
    buildForeign: 'Nicht im $t(glossary:chord_one): {{chosen}}. Es fehlt: {{correct}}.',
    buildSpelling:
      '{{chosen}} und {{correct}} klingen gleich, werden aber verschieden geschrieben. Gefragt ist hier die Schreibweise {{correct}}.',
    buildDirection:
      'Dein $t(glossary:interval_one) geht in die andere Richtung. Lies in der Aufgabe nach, ob es aufwärts oder abwärts geht.',
    buildInterval: 'Aufgebaut hast du: {{chosen}}. Gefragt ist: {{correct}}.',
    scaleTones:
      'Vergleiche die Töne: Zu deiner Antwort gehört {{chosen}}, notiert ist {{correct}}.',
    scaleType:
      'Deine $t(glossary:scale_one) ist in sich richtig, aber von anderer Art: {{chosen}}. Gefragt ist: {{correct}}.',
    scalePosition_one: 'Der erste Ton stimmt. Danach steht {{chosen}}, richtig ist {{correct}}.',
    scalePosition_other:
      'Die ersten {{count}} Töne stimmen. Danach steht {{chosen}}, richtig ist {{correct}}.',
    signatureCompare:
      'Zu {{chosen}} gehört: {{chosenSignature}}. Hier steht: {{correctSignature}}.',
    signatureOrder:
      'Das sind die richtigen Vorzeichen. Achte noch auf ihre feste Reihenfolge: {{correct}}.',
    signatureOther:
      'Das ist die $t(glossary:keySignature_one) von {{chosen}}. Gefragt ist {{correct}}.',
    keyOctave: 'Der Tonname stimmt, aber die Taste liegt in einer anderen $t(glossary:octave_one).',
    keyNatural:
      'Das ist die Taste für den $t(glossary:naturalNote_one) {{natural}}. Das $t(glossary:accidental_one) verschiebt ihn um {{distance}} {{direction}}.',
    keyDirection:
      'Vom $t(glossary:naturalNote_one) {{natural}} aus ging es in die falsche Richtung. Ein $t(glossary:sharp_one) führt auf der $t(glossary:keyboard_one) nach rechts, ein $t(glossary:flat_one) nach links.',
    keyRight: 'Das war knapp: Die richtige Taste ist die nächste rechts daneben.',
    keyLeft: 'Das war knapp: Die richtige Taste ist die nächste links daneben.',
    stepDirection: 'Die Schrittweite stimmt, aber die Richtung nicht.',
    stepSize:
      'Die Richtung stimmt, aber die Weite nicht. Dein Schritt: {{chosen}}. Gefragt: {{correct}}.',
    gapLong: 'Mit deiner Antwort wäre der $t(glossary:measure_one) zu voll.',
    gapShort: 'Mit deiner Antwort wäre der $t(glossary:measure_one) noch nicht voll.',
    knowledge: '{{term}} bedeutet etwas anderes: {{definition}}',
    match: '{{correct}} von {{total}} Zuordnungen stimmen bereits.',
    orderReversed: 'Die Reihenfolge stimmt, aber in umgekehrter Richtung.',
  },
  rule: {
    open: 'Regel dazu nachlesen',
    close: 'Regel schließen',
    repeated: 'Hier hakt es gerade öfter. Lies die Regel in Ruhe nach, bevor du weitermachst.',
    choose: 'Karte auswählen',
  },
  mastery: {
    title: 'Dein Können in dieser Runde',
    newSkills: 'Neu geübt',
    repeatedSkills: 'Wiederholt',
    secure: 'Sitzt',
    growing: 'Auf gutem Weg',
    practise: 'Noch üben',
    detail: '{{correct}} von {{total}} ohne Lösungshilfe richtig',
    next: 'Weiter: {{title}}',
    nextReason: 'Du hast die Grundlage dafür geschafft.',
    retryReason:
      'Übe noch einen Durchgang mit neuen Aufgaben. Bestehst du ihn, öffnet sich die nächste Lektion.',
  },
  today: {
    title: 'Heute lernen',
    step: 'Schritt {{count}}',
    resumeTitle: 'Angefangenen Durchgang beenden',
    resumeAction: 'Weitermachen',
    reviewTitle: 'Auffrischen, was du schon kannst',
    reviewReason_one:
      '{{count}} Thema ist fällig. Kurz abrufen, bevor du es vergisst, festigt es am besten.',
    reviewReason_other:
      '{{count}} Themen sind fällig. Kurz abrufen, bevor du sie vergisst, festigt sie am besten.',
    reviewAction: 'Auffrischen',
    lessonReasonFirst: 'Hier beginnt dein Lernweg.',
    lessonReasonRetry: 'Hier fehlt noch ein bestandener Durchgang. Es warten neue Aufgaben.',
    lessonReasonContinue: 'Das baut direkt auf deiner letzten Lektion auf.',
    lessonReasonNew: 'Dafür kennst du alle Grundlagen.',
    lessonAction: 'Lektion beginnen',
    weaknessTitle: 'Gezielt nachüben',
    weaknessReason: 'Zehn Aufgaben zu dem, was dir noch schwerfällt.',
    weaknessAction: 'Nachüben',
    done: 'Du hast alle freigeschalteten Lektionen geschafft. Bleib mit Auffrischen und freiem Üben dran.',
    doneTitle: 'Alles geschafft',
  },
  lesson: {
    overview:
      'Deine erste Lektion: zehn Aufgaben zum Lesen und Hören. Lerne die Grundlagen, übe mit Hinweisen und wiederhole deine Fehler mit neuen Notenbeispielen.',
    open: 'Lektion ansehen',
    openNamed: '{{title}} öffnen',
    openAnother: 'Lektion öffnen',
    missing: 'Diese Lektion gibt es noch nicht.',
    taskCount_one: '{{count}} Aufgabe',
    taskCount_other: '{{count}} Aufgaben',
    exampleTempo: 'Klangbeispiel: {{bpm}} $t(glossary:notes.quarter_other) pro Minute.',
    scrollExample: 'Verschiebe das Notenbild seitlich, um alle Töne zu sehen.',
    keyboardExample: 'Klaviaturbeispiel; markierte Tasten: {{notes}}.',
    pulseExampleTempo: 'Klangbeispiel: {{bpm}} Schläge pro Minute, zwei Zählgruppen.',
    keyboardMarkers: 'Punkte markieren die Tasten des Notenbeispiels.',
    scrollKeyboardExample:
      'Verschiebe die Klaviatur seitlich, um alle beschrifteten Oktavlagen zu sehen.',
    start_one: 'Mit {{count}} Aufgabe starten',
    start_other: 'Mit {{count}} Aufgaben starten',
    restart: 'Lektion erneut üben',
    home: 'Zurück zum Lernen',
    introProgress: 'Einführung {{current}} von {{total}}',
    introNext: 'Nächste Einführungskarte',
    introBack: 'Vorherige Einführungskarte',
    example: 'Klangbeispiel',
    chooseExample: 'Beispiel auswählen',
    progressLabel: 'Fortschritt der Lektion',
    hearingPaused:
      'Hörfragen werden in dieser Lektion einschließlich der Wiederholung übersprungen. Beim nächsten Durchgang kannst du mit Kopfhörern wieder hören.',
    reviewTitle: 'Übe deine Fehler noch einmal',
    reviewIntro_one:
      'Eine Aufgabe war noch nicht richtig. Du bekommst ein neues Notenbeispiel zum selben Thema. Dein Erstversuch bleibt getrennt gezählt.',
    reviewIntro_other:
      '{{count}} Aufgaben waren noch nicht richtig. Du bekommst neue Notenbeispiele zu denselben Themen. Dein Erstversuch bleibt getrennt gezählt.',
    reviewStart: 'Wiederholung starten',
    reviewProgress: 'Wiederholung {{current}} von {{total}}',
    reviewProgressLabel: 'Fortschritt der Wiederholung',
    roundEnd: 'Runde abschließen',
    complete: 'Lektion beendet',
    passed: 'Lektion geschafft!',
    initialResult: 'Im Erstversuch: {{correct}} von {{answered}} richtig.',
    accuracy: 'Genauigkeit im Erstversuch: {{value}} %.',
    reviewResult_one: 'In der Wiederholung: {{correct}} von {{count}} Aufgabe richtig.',
    reviewResult_other: 'In der Wiederholung: {{correct}} von {{count}} Aufgaben richtig.',
    reviewAssisted_one: 'Eine Wiederholung mit Hinweis beantwortet.',
    reviewAssisted_other: '{{count}} Wiederholungen mit Hinweis beantwortet.',
    reviewSkipped_one: 'Eine Hörfrage in der Wiederholung ausgelassen.',
    reviewSkipped_other: '{{count}} Hörfragen in der Wiederholung ausgelassen.',
    unresolved_one:
      'Eine Aufgabe braucht noch Übung. Starte einen neuen Durchgang, wenn du bereit bist.',
    unresolved_other:
      '{{count}} Aufgaben brauchen noch Übung. Starte einen neuen Durchgang, wenn du bereit bist.',
    allResolved: 'Alle beantworteten Themen wurden richtig gelöst, teilweise in der Wiederholung.',
    duration: 'Übungszeit: {{minutes}} Min. {{seconds}} Sek.',
    saving: 'Ergebnis wird auf diesem Gerät gespeichert …',
    saved: 'Ergebnis auf diesem Gerät gespeichert.',
    saveError:
      'Dein Ergebnis wurde noch nicht gespeichert. Lass diese Seite geöffnet und versuche es erneut. Dein Erstversuch und deine Wiederholung bleiben hier sichtbar.',
    retrySave: 'Speichern erneut versuchen',
    latestTitle: 'Dein letzter Durchgang',
    latestSummary: '{{correct}} von {{answered}} im Erstversuch richtig.',
    latestReview: '{{correct}} von {{total}} Wiederholungen richtig.',
    latestDate: 'Geübt am {{date}}',
    olderVersion: 'Dieser Durchgang gehört zu einer früheren Version der Lektion.',
    loadError: 'Gespeicherte Ergebnisse konnten nicht geladen werden. Du kannst trotzdem üben.',
    retryLoad: 'Ergebnisse erneut laden',
  },
  piano: {
    settings: 'Anpassen',
    title: 'Klaviatur',
    midiDevice: 'MIDI-Keyboard',
    midiConnect: 'MIDI verbinden',
    midiIntro:
      'USB- oder bereits gekoppeltes Bluetooth-MIDI-Keyboard verbinden. Die Töne werden nur auf diesem Gerät verarbeitet.',
    midiNoDevice:
      'Noch kein MIDI-Eingabegerät gefunden. Verbinde ein Keyboard und prüfe die Kopplung.',
    midiUnavailable:
      'MIDI ist hier nicht verfügbar oder der Zugriff wurde abgelehnt. Prüfe Browser, Gerät und Berechtigungen.',
    midiConnected: 'MIDI: {{device}}',
    midiOutOfRange:
      'Diese Taste liegt außerhalb des angezeigten Ausschnitts und wurde nicht übernommen.',
    midiDisconnected: 'MIDI-Keyboard getrennt. Verbinde es erneut oder wähle ein anderes Gerät.',
    midiVelocity: 'Anschlag {{velocity}}/127',
    midiSustain: 'Sustain an',
    labels: 'Tonnamen',
    labels_none: 'Keine Beschriftung',
    labels_de: 'Deutsch (H/B)',
    labels_intl: 'International (B/B♭)',
    range: 'Tonumfang',
    range_practice: 'c¹–e²',
    range_middle: 'c–c³',
    range_full: 'Ganzes Klavier (A₂–c⁵)',
    range_fixed: 'Ausschnitt: {{from}}–{{to}}',
    eitherName: '{{sharp}} oder {{flat}}',
    smaller: '−',
    larger: '+',
    smallerHint: 'Tasten verkleinern',
    largerHint: 'Tasten vergrößern',
    lower: 'Tiefer',
    higher: 'Höher',
    moveMode: 'Verschieben',
    playMode: 'Spielen',
    playHint:
      'Berühre eine oder mehrere Tasten. Verschieben bewegt den Ausschnitt, ohne zu spielen.',
    moveHint: 'Wische nach links oder rechts. Mit Spielen schaltest du den Klang wieder ein.',
    shortcutHint:
      'Bei Fokus auf der Klaviatur: Die physischen Tasten ab A spielen c¹–e² (QWERTZ: A W S E D F T G Z H U J K O L P Ö). Tab und Leertaste oder Enter spielen einzelne Tasten.',
    shortcutFixedHint:
      'Mit fokussierter Klaviatur spielen die Buchstabentasten nur Töne im gezeigten Ausschnitt. Tab und Leertaste oder Enter spielen einzelne Tasten.',
    shortcutPageHint:
      'Auf deiner Tastatur spielen die Buchstaben ab der tiefsten Taste aufwärts (QWERTZ: A W S E D F T G Z H U J K O L P Ö). Tab und Leertaste oder Enter spielen einzelne Tasten.',
  },
  audioTest: {
    title: 'Audio-Test',
    intro: 'Für Latenzmessungen (P1.16). Der Ton startet beim Berühren, nicht erst beim Loslassen.',
    tone: 'Ton a¹',
    chord: 'C-Dur-Dreiklang',
    sequence: 'Tonleiter mit Metronom',
    metronome: 'Metronom 90 BPM',
    stop: 'Alles stoppen',
    notStarted: 'Der Klang startet beim ersten Tippen.',
    sampleRate: 'Abtastrate: {{rate}} Hz',
    reportedLatency: 'Vom System gemeldete Latenz: {{base}} ms Verarbeitung, {{output}} ms Ausgabe',
    noReportedLatency: 'Das System meldet keine Latenz; bitte messen (siehe Anleitung).',
    piano_idle: 'Klavier: lädt beim ersten Ton.',
    piano_loading: 'Klavier wird geladen … bis dahin einfacher Klang.',
    piano_ready: 'Klavier bereit.',
    piano_error: 'Klavier konnte nicht geladen werden; einfacher Klang.',
  },
  highlight: {
    correct: 'richtig',
    wrong: 'falsch',
    active: 'ausgewählt',
    now: 'aktueller Ton',
  },
  common: {
    close: 'Schließen',
    back: 'Zurück zur vorigen Seite',
  },
  profile: {
    yours: 'Dein Profil',
    guestHint:
      'Dein Fortschritt liegt nur auf diesem Gerät. Mit einem kostenlosen Konto sicherst du ihn und lernst auf anderen Geräten weiter.',
    guestAction: 'Fortschritt sichern',
    learning: 'Lernziele',
    account: 'Konto und Daten',
    musicSettings: 'Musik und Profil',
    noteNaming: 'Tonnamen',
    names_auto: 'Wie die App-Sprache',
    names_de: 'Deutsch (H und B)',
    names_intl: 'International (B und B♭)',
    harmonySystem: 'Harmonik-System',
    harmony_functions: 'Funktionen',
    harmony_roman: 'Stufen',
    harmony_both: 'Funktionen und Stufen',
    sound: 'Klang',
    answerSounds: 'Töne bei Antworten',
    exerciseInstrument: 'Instrument der Hörübungen',
    exerciseInstrumentHint:
      'Hörübungen klingen auf dem gewählten Instrument. Rhythmen, die Klaviatur und die Beispiele in den Lerntexten bleiben beim Klavier.',
    instrument_piano: 'Klavier',
    instrument_strings: 'Streicher',
    referencePitch: 'Kammerton a¹',
    hz: '{{value}} Hz',
    musicSettingsHint:
      'Tonnamen und Kammerton wirken auf neue Beispiele und Eingaben. Englisch (US/UK) wählst du über die App-Sprache.',
    harmonySystemHint:
      'Der Tutor berücksichtigt dein Harmonik-System, soweit die Quellen es unterstützen.',
    displayName: 'Anzeigename (optional)',
    saveName: 'Anzeigenamen speichern',
    syncLoading: 'Profileinstellungen werden geladen …',
    syncError:
      'Die Profileinstellungen konnten nicht vollständig gespeichert oder synchronisiert werden. Bitte versuche es erneut.',
    syncLocal: 'Diese Einstellungen sind auf diesem Gerät gespeichert.',
    syncSaving: 'Profileinstellungen werden auf diesem Gerät gespeichert …',
    syncPending: 'Änderungen warten auf die Kontosynchronisation.',
    syncSaved: 'Profileinstellungen mit deinem Konto synchronisiert.',
    soundDisabled: 'Der Klang ist in deinen Einstellungen ausgeschaltet.',
    enableSound: 'Klang einschalten',

    settings: 'Einstellungen',
    language: 'Sprache',
    languageDevice: 'Wie das Gerät',
    appearance: 'Erscheinungsbild',
    appearanceSystem: 'Wie das Gerät',
    appearanceLight: 'Hell',
    appearanceDark: 'Dunkel',
    haptics: 'Vibration',
    reduceMotion: 'Bewegung reduzieren',
    reduceMotionHint: 'Gilt zusätzlich zur Einstellung des Geräts.',
    more: 'Mehr',
    gallery: 'Bausteine (nur Entwicklung)',
    licenses: 'Lizenzen',
    audioTest: 'Audio-Test (Messungen)',
    fsrsLicense:
      'Wiederholungsplanung: ts-fsrs 6.0.1 © 2026 Open Spaced Repetition, MIT-Lizenz. Vollständiger Lizenztext unter Recht & Informationen.',
    bravuraLicense:
      'Notenfont Bravura © Steinberg Media Technologies GmbH, SIL Open Font License 1.1',
    figtreeLicense: 'Schrift Figtree © 2022 The Figtree Project Authors, SIL Open Font License 1.1',
    accidentalsLicense:
      'Vorzeichen im Text: Teilmenge von Bravura Text © Steinberg Media Technologies GmbH, SIL Open Font License 1.1, umbenannt in Harmonia Accidentals',
    pianoLicense:
      'Klavierklang: Salamander Grand Piano von Alexander Holm, CC BY 3.0 (creativecommons.org/licenses/by/3.0). Bearbeitet: Auswahl, gekürzt, Lautheit und Stimmung ausgeglichen.',
    stringsLicense:
      'Streicher und Holzblock: VSCO 2 Community Edition und VCSL von Versilian Studios, CC0 1.0. Bearbeitet.',
  },
  path: {
    title: 'Dein Lernpfad',
    overview:
      '{{completed}} von {{total}} Einheiten bestanden · {{tested}} durch Einstufung getestet',
    overviewUnits: '{{completed}} von {{total}} Einheiten bestanden',
    progress: 'Fortschritt im Kurs',
    rule: 'Bestehen: mindestens {{percent}} % richtige Erstversuchsantworten. Hinweise 1–2 sind erlaubt; Lösungen und ausgelassene Aufgaben zählen nicht als richtig.',
    loading: 'Lernpfad wird geladen …',
    loadError:
      'Der Lernpfad konnte nicht geladen werden. Versuche es erneut oder lerne vorübergehend ohne Speicherung.',
    guest:
      'Fortschritt auf diesem Gerät gespeichert. Mit einem Konto kannst du ihn synchronisieren.',
    syncing: 'Fortschritt wird synchronisiert …',
    syncClock:
      'Die Uhrzeit dieses Geräts liegt vor der Serverzeit. Prüfe Datum und Uhrzeit. Dein Fortschritt bleibt gespeichert.',
    syncError:
      'Synchronisation fehlgeschlagen. Deine Ergebnisse bleiben auf diesem Gerät. Bei Verbindung wird erneut synchronisiert.',
    synced: 'Fortschritt mit deinem Konto synchronisiert.',
    syncNow: 'Jetzt synchronisieren',
    outdated:
      'Einige gespeicherte Versuche stammen aus einer anderen Inhaltsversion. Sie bleiben erhalten, schalten diese Version aber nicht frei.',
    areas: 'Lernbereich',
    allAreas: 'Alle Bereiche',
    areaHint:
      'Du kannst den Bereich jederzeit wechseln. Voraussetzungen können auch aus anderen Bereichen stammen.',
    levels: 'Stufe wählen',
    allLevels: 'Alle Stufen',
    allLevelsShort: 'Alle',
    level: 'Stufe {{level}}',
    status_locked: 'Gesperrt',
    status_open: 'Offen',
    status_completed: 'Bestanden',
    status_tested: 'Durch Einstufung getestet',
    unitProgress: 'Bestandene Lektionen',
    lessonCount_one: '{{count}} Lektion',
    lessonCount_other: '{{count}} Lektionen',
    lessonProgress: '{{completed}} von {{total}} Lektionen bestanden',
    testedHint:
      'Durch deine Einstufung zugänglich. Die Lektionen kannst du jederzeit üben; sie zählen erst nach einem bestandenen Versuch als bestanden.',
    prerequisite: 'Voraussetzung: {{title}}',
    choirRule:
      'Für den Chorabschluss brauchst du mindestens {{percent}} % anrechenbare richtige Erstversuchsantworten und mindestens eine im Erstversuch bestandene Gesangsaufgabe ohne angezeigte Lösung. Hinweise sind erlaubt. Mikrofonaufgaben kannst du weiter überspringen.',
    choirRequiredResult:
      'Noch nicht bestanden: {{correct}} von {{total}} Aufgaben zählen. Für den Chorabschluss fehlt eine im Erstversuch bestandene Gesangsaufgabe ohne angezeigte Lösung. Zusätzlich gilt die {{percent}}-%-Regel.',
    choirProgress: 'Anrechenbar bestandene Gesangsaufgaben im Erstversuch: {{count}}.',
    independentLessons:
      'Wähle eine freigeschaltete Lektion. Du musst die anderen Lektionen dieser Einheit dafür nicht bestehen. Die noch fehlenden Voraussetzungen stehen bei der jeweiligen Lektion.',
    independentLessonLocked:
      'Diese Lektion ist noch gesperrt. Bestehe zuerst ihre Voraussetzungen im Lernpfad. Die anderen Lektionen dieser Einheit musst du dafür nicht bestehen.',
    showNamed: 'Lektionen in {{title}} anzeigen',
    hideNamed: 'Lektionen in {{title}} ausblenden',
    lessonLocked:
      'Diese Lektion ist noch gesperrt. Bestehe zuerst die vorherigen Lektionen und die Voraussetzungen im Lernpfad.',
    passed: 'Bestanden: {{correct}} von {{total}} Aufgaben zählen für die Freischaltung.',
    failed:
      'Noch nicht bestanden: {{correct}} von {{total}} Aufgaben zählen. Für die Freischaltung brauchst du mindestens {{percent}} %.',
    resultHint:
      'Die Fehlerwiederholung verändert die Erstversuchsquote nicht. Ein früherer bestandener Versuch bleibt gültig.',
  },
  gallery: {
    contextQuestion: 'Quellenbezogene Aufgabe',
    grandStaff: '$t(glossary:grandStaff_one): Lernbild',
    durationSymbols: 'Notenwerte und Pausen',
    keyboardExample: '$t(glossary:keyboard_one): Lernbeispiel',
    pulseExample: '$t(glossary:pulse): Zählgruppen',
    title: 'Bausteine',
    intro: 'Alle Grundbausteine des Design-Systems. Nur in Entwicklungsbuilds.',
    preview: 'Vorschau',
    text: 'Schrift',
    sampleDisplay: 'Lektion geschafft!',
    sampleTitle: 'Welches Intervall hörst du?',
    sampleBody: 'Setze eine Note eine große Terz über c¹.',
    sampleMuted: 'Runde 3 von 4 · etwa 4 Minuten',
    sampleAccidentals: 'Fis und Ges klingen gleich, werden aber verschieden notiert: F♯ und G♭.',
    buttons: 'Knöpfe',
    primary: 'Prüfen',
    secondary: 'Noch mal hören',
    ghost: 'Überspringen',
    success: 'Weiter',
    danger: 'Verstanden',
    disabled: 'Gesperrt',
    progress: 'Fortschritt',
    progressValue: '{{done}} von {{total}}',
    more: 'Eine Runde weiter',
    feedback: 'Rückmeldung',
    correctMessage: 'c¹–e¹ ist eine große Terz: drei Stammtöne, vier $t(glossary:semitone_other).',
    wrongMessage:
      'c¹–es¹ ist eine kleine Terz. Für die große Terz fehlt ein $t(glossary:semitone_one).',
    replay: 'Noch mal anhören',
    card: 'Karte',
    cardText: 'Karten tragen Inhalte wie Notenbilder oder Statistiken.',
    list: 'Listen und Schalter',
    sheet: 'Blatt von unten',
    openSheet: 'Blatt öffnen',
    sheetTitle: 'Erscheinungsbild',
    sheetText: 'Hier stehen Auswahl oder Details. Schließen per Knopf, Tippen daneben oder Zurück.',
    brand: 'Marke',
    symbols: 'Symbole',
    stages: 'Violette Bühnen',
    inputs: 'Eingaben',
    tiles: 'Kennzahlen und Chips',
    sampleStreak: 'Tage Serie',
    sampleGoal: 'Tagesziel',
    sampleXp: 'XP gesamt',
    celebrate: 'Feiern',
  },
  analytics: {
    choiceTitle: 'Freiwillige Nutzungsstatistik',
    choiceBody:
      'Mit deiner Zustimmung wertet Harmonia im eigenen Supabase-System App-Nutzungstage, Onboarding, Lektionsstarts und bestätigte Abschlüsse, Paywall-Aufrufe, bestätigte Käufe sowie Tutor-Anfragen und deren Kosten aus. Dazu gehören Konto-Zuordnung, Sprache, Plattform und Ereigniszeit. Antworten, Tutor-Texte, E-Mail-Adressen und Werbe-IDs gehören nicht zu diesen Statistiken. Nur für angemeldete Konten; keine rückwirkende Erfassung. Die Beobachtung endet spätestens nach zwölf Monaten. Widerruf stoppt die Erfassung sofort auf diesem Gerät; nach Synchronisation werden die bisherigen Analytics-Daten deines Kontos gelöscht. Du kannst ohne Zustimmung genauso lernen.',
    allow: 'Nutzungsstatistik erlauben',
    unavailable: 'Die Erfassung ist bis zur rechtlichen Freigabe ausgeschaltet.',
    accountOnly:
      'Gäste werden nicht erfasst. Die freiwillige Wahl ist nach der Anmeldung und rechtlichen Freigabe verfügbar.',
  },
  /** Anmeldecode per E-Mail, siehe tools/brand/email.mjs */
  emailCode: {
    intro: 'Dein Code für die E-Mail-Anmeldung',
    enter: 'Gib den sechsstelligen Code in {{app}} ein. Teile ihn mit niemandem.',
    ignore: 'Falls du keine Anmeldung angefordert hast, kannst du diese E-Mail ignorieren.',
  },
  startScreen: {
    slow: 'Das Laden dauert länger als üblich. Prüfe deine Internetverbindung und lade die Seite neu.',
    script: 'Diese App braucht JavaScript. Schalte es in den Einstellungen deines Browsers ein.',
  },
  quality: {
    failureTitle: 'Hier ist etwas schiefgelaufen.',
    failureBody:
      'Versuche, die Ansicht erneut zu öffnen. Deine gespeicherten Lernstände werden dabei nicht gelöscht.',
    retryFailed: 'Die Ansicht konnte noch nicht geöffnet werden. Bitte versuche es später erneut.',
    notFound: 'Diese Seite gibt es nicht.',
    notFoundBody: 'Du kannst zu deinem Lernbereich zurückkehren.',
    home: 'Zum Lernbereich',
  },
} as const;
