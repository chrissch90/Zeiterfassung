# Zeiterfassung (installierbare Offline-App)

Eine Datei-App ohne Build-Schritt. Veröffentlicht über GitHub Pages aus dem Branch `main`.

## Dateien
- `index.html`: die ganze App (HTML, CSS, JavaScript). Daten liegen im Browser (localStorage, Fotos in IndexedDB).
- `sw.js`: Service Worker für den Offline-Betrieb. Immer aus dem Speicher, keine Erneuerung im Hintergrund (Updates nur über „Jetzt laden“).
- `manifest.webmanifest`, `icon-*.png`: Installation als App.
- `version.json`: Quelle für die Update-Prüfung in den Optionen.

## Neue Version veröffentlichen (immer alle drei zusammen)
1. `APP_VERSION` in `index.html` erhöhen.
2. `version.json`: `version`, `datum` und `aenderungen` (kurze Sätze auf Deutsch, für den Nutzer) anpassen. Die Version muss zu `APP_VERSION` passen.
3. `sw.js` NICHT mehr ändern (ab 2.2.1). Der Offline-Speicher ist fest (`CACHE='atwork-fest'`) und erneuert sich nie von selbst. Eine neue Version holt der Nutzer nur mit „Jetzt laden“ (Mehr → Updates), die App leert dann den Speicher. Neue Dateien nur in `FILES` ergänzen, wenn nötig.
4. `NEWS` (und bei Bedarf `SOON`) in `index.html` ergänzen: kurze Sätze für das Fenster „Neuigkeiten“. Es liegt offline in der App und kommt nach einem Update einmal. `NEWS` enthält nur die aktuelle und die letzten zwei Versionen (ältere Einträge löschen). `SOON` („Bald“) bei jeder Version prüfen: Fertiges entfernen, nur Geplantes lassen.
Danach nach `main` pushen. GitHub braucht 1 bis 2 Minuten, die Prüfung sieht die neue Version bis zu 10 Minuten später.

## Regeln
- Keine persönlichen Daten ins Repository (es ist öffentlich). Nutzerdaten bleiben auf dem Gerät.
- Bestehende Daten dürfen durch Updates nie verloren gehen. Ändert sich das Datenformat, beim Laden migrieren.
- Alles auf Deutsch, bedienbar mit einer Hand auf dem Handy, Texte in einfacher Sprache.
- Vor dem Veröffentlichen testen: Syntax prüfen, im Browser durchspielen, auch offline.

## Konto und Cloud (ab 2.0.0)
- In `index.html` steht `SB` (`url`, `key`): nur die öffentliche Projekt-Adresse und der Publishable/anon-Schlüssel von Supabase. **Nie** den secret/service_role-Schlüssel ins Repository. Der Firmen-Code liegt nur auf dem Server (Tabelle `config`), nie in der App.
- Ist `SB` leer, zeigt die Seite „Konto und Cloud“ nur einen Hinweis. Die App läuft dann wie vorher.
- Daten werden auf dem Gerät mit AES-GCM verschlüsselt (Sicherungs-Passwort + Wiederherstellungsschlüssel). Der Server sieht nur verschlüsselte Dateien.
- `sw.js` lässt Anfragen an fremde Adressen (Supabase) direkt durch. Das nicht ändern, sonst gehen die Kopfzeilen mit dem Anmelde-Schlüssel verloren.
