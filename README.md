# Oppanai (ஒப்பனை)

A free course, in Tamil and English, for people learning to do makeup **on clients** for weddings and functions.

மற்றவர்களுக்கு makeup செய்யக் கற்றுக்கொள்பவர்களுக்கான இலவச course. தமிழிலும் ஆங்கிலத்திலும்.

![Four phone screens: home, a lesson, practice mode and a client's face chart](docs/screens.jpg)

## What it does

- **Lessons.** Nine lessons in three modules. Each has products and tools, safety notes, timed steps with a standard to reach, changes for different skin and features, faults with corrections, videos and a short quiz.
- **Practice mode.** One step at a time in large text, with a timer. At the end you compare your time with the guide and tick off your work.
- **Client cards.** Consultation answers, allergy history, patch test, a face chart you colour in, and a schedule worked out backwards from the time makeup must be finished.
- **Kit checklist.** 37 items to pack before a function.
- **Library.** 22 videos on YouTube, 9 of them in Tamil, and the 12 sources behind the lessons.

| Module | Lessons |
| --- | --- |
| Foundations | Kit setup and hygiene, Client consultation, Skin preparation |
| Application | Shade matching and base, Eye makeup, Lip makeup |
| On the day | Setting and wear time, Camera check and handover, The complete muhurtham look |

## Run it

It is a static site with no build step and nothing to install. From the project folder:

```
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Use a web server like this one, because opening `index.html` straight from disk can lose saved progress on reload. Any static web host will also work.

## Files

| File | What is in it |
| --- | --- |
| `index.html` | Page shell and all styles |
| `app.js` | Screens, practice timer, client cards and saving |
| `lessons.js` | Lessons, sources and kit list |
| `art.js` | The face chart and lesson diagrams |
| `img/` | Photos, credited in [CREDITS.md](CREDITS.md) |
| `tools/check_links.py` | Checks that every video and source link still works |

### Editing a lesson

All course text is in `lessons.js`, written as `['Tamil', 'English']` pairs. A comment above the lessons explains each field.

- Keep the lesson ids (`c-kit`, `c-base` and so on). Saved progress depends on them.
- Quiz answers and assessment ticks are saved by position, so reordering them changes what people have already saved.
- When you change a lesson, update the "last revised" date in `app.js`, in both languages.

### Checking the links

```
python3 tools/check_links.py
```

It lists each video and source as ok, gone, to look at, or not checked. It needs only Python 3 and changes nothing.

## Saved data

Progress and client cards are stored in the browser on that device. When the app runs as a claude.ai artifact, it can also save them to private storage on the person's Claude account. The app has no server of its own.

Client cards can hold health details such as allergies. Ask clients before recording them, and don't add real client data to this repository.

## Before you teach from it

- The lessons need a review by an experienced makeup artist, especially the safety notes.
- The main skin and eye safety notes were compared with the AAD, AAO and FDA pages on 25 December 2026. The Indian qualification pages and the Lab Muffin page have not been checked.
- The videos were found by web search and have not been watched yet.
- Step times are estimates.
- This is not a certified course, and it does not replace medical advice.

## Licence

- **Code**, including the face chart and diagrams: [MIT](LICENSE).
- **Lesson text** in `lessons.js`, in both languages: [CC BY 4.0](LICENSE-CONTENT.txt). You can share and adapt it, including commercially, if you give credit, link to the licence and say what you changed. Credit it as "Oppanai by yaazhnilan" with a link to this repository.
- **Photos**: by other people, under CC BY 2.0. See [CREDITS.md](CREDITS.md). The two licences above do not cover them.
