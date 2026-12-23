# SeeBase

Lerntrainer für **Datenbanken und Informationssysteme 2**. Jedes Thema ist ein Gebäude auf einer Insel im See. Wer lernt, baut.

- **Häppchen:** 17 Themen, 53 kurze Lektionen, 167 Aufgaben. Erst eine Idee, dann eine kleine Frage. Falsches kommt am Ende noch einmal.
- **Wiederholen:** Aufgaben kommen in wachsenden Abständen zurück. Erst dann erreicht ein Gebäude Stufe 3.
- **Spielhalle:** 9 Spiele, die meisten mit immer neuen Aufgaben (Konflikte, Sperren, Isolation Level, Recovery, Cube, CAP …).
- **SQL-Werkstatt:** 27 Aufgaben auf echtem PostgreSQL, das im Browser läuft.
- **Prüfungsburg:** Probeklausur mit 100 Punkten in 80 Minuten, Musterlösung und Punkteliste zum Selbstbewerten.

## Starten

```
python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen. Ein Doppelklick auf `index.html` reicht für alles außer der SQL-Werkstatt.

## Veröffentlichen mit GitHub Pages

Settings → Pages → Deploy from a branch → `main`, Ordner `/ (root)`. Es gibt keinen Build-Schritt.
Bei einem privaten Repo braucht Pages in der Regel einen bezahlten GitHub-Plan.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `js/content/` | Lerninhalte, SQL-Aufgaben, Prüfungsaufgaben |
| `js/engine.js` | Logik für Schedules, 2PL, Recovery und Isolation |
| `js/island.js` | Die gezeichnete Insel |
| `js/games.js`, `js/sql.js`, `js/exam.js` | Spiele, Werkstatt, Prüfung |
| `tests/` | `npm test`, dazu `klick.py` und `perfekt.py` für die Oberfläche |

Der Fortschritt liegt nur im Browser (localStorage). Im Logbuch lässt er sich auf ein anderes Gerät mitnehmen.

## Fremde Bestandteile

[PGlite](https://pglite.dev) (Lizenz in `vendor/pglite/`), Schriften Gabarito, Atkinson Hyperlegible Next und JetBrains Mono (Lizenzen in `fonts/`). Aufgaben und Texte sind selbst geschrieben, keine Folien oder Altklausuren.
