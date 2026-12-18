// Bisheriger Aufruf der Stufe-2-Vorprüfung (M5-S2-V); die Prüfung selbst liegt in stage-audit.mjs.
process.argv.splice(2, 0, '--level', '2');
await import('./stage-audit.mjs');
