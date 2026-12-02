# Stuvety

Live website: **https://drax12341.github.io/stuvety/**

The public GitHub Pages version runs the browser-based study tools without requiring the creator's PC. Hosting uses GitHub's free public-repository Pages service. Pages cannot run the Java/OpenAI backend, so this version provides source-based programs, flashcards, quizzes, notes, planner, customization and source search. AI generation, grading and PDF/image interpretation require a separate secure backend. No API key is published. Study data stays in each visitor's browser; use backup export/import to move existing localhost data to the hosted site.

To update Pages: run `node scripts/build-pages.mjs`, then commit and push `docs/` alongside source changes. The Pages source is branch `main`, folder `/docs`. The generated `docs/hosting.js` enables static mode; the Java source keeps backend mode enabled. `node tests/browser-pages.mjs` verifies the generated site at a project subpath; set `PAGES_URL` to test the live URL.

A local study workspace built with Java 26 and plain HTML, CSS and JavaScript. The interface supports Dutch and English, with the supplied book-and-spark Stuvety branding.

For the downloadable ZIP, extract both files and run java -jar stuvety.jar from that folder. Java 26 is required.

## Build and run

Install JDK 26, then run in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File build.ps1
java -jar dist/stuvety.jar
```

Open http://127.0.0.1:8080. The build script uses `JAVA_HOME`, or a Java 26 installation in your user `.jdks` directory. If `java` is not on your PATH, run the executable from your JDK's `bin` directory. IntelliJ can also run `org.example.Main` directly.

Maven also builds an executable JAR with its entry point configured in `pom.xml`:

```powershell
mvn package
java -jar target/stuvety.jar
```

Choose a subject, school level, learning goal and session length, then paste notes or drop a file. With AI configured, Stuvety builds a program containing concepts, prerequisite relationships, exact source evidence and 1–8 guided lessons. Each lesson includes expandable explanations, a sequence-building exercise, a worked example with revealable steps, a checkpoint with hints and a written application question with an explicit rubric. The AI gives provisional feedback on written answers; self-assessment is also available.

Study time is a draggable **5–120 minute slider** with exact one-minute entry, presets and keyboard arrows. School choices include every HAVO year 1–5, VWO and gymnasium year 1–6, every VMBO track/year, practical education, MBO levels and higher education, plus custom levels and subjects. Use **Save as my default** to retain your time, class, subject, goal, difficulty, explanation style, coaching style, exam date and additional learning instructions. Those choices are included in program generation; programs now support 1–8 lessons according to time and source coverage.

**Your preferences** opens live controls for light/dark/device themes, four accent colors, compact/comfortable spacing, reading size, readable font and reduced motion. The learning pane stores your usual setup; applying it preserves the source text already in the composer. Focus and break lengths have their own sliders. Appearance follows your device when requested, and preferences travel with your backup. Restoring default preferences keeps study data intact.

The tutor has dedicated modes for explanations, worked steps, hints, examples, guiding questions, reasoning checks and source search. Structured AI answers can include expandable steps, examples, a question for the learner, clickable follow-ups and exact source evidence. You can copy an answer, read it aloud or save it into the set's **Notes** tab. Questions and notes are saved locally; Ctrl/Cmd+Enter sends a question. Failed responses keep your question available for retry. The tutor retains conversation context, applies learning preferences and uses the set's selected level. Without a key, source search remains available and is explicitly labelled as search rather than AI.

Favorite sets, filter by favorite/AI/source route, sort by date/name/progress, search by title/subject/goal, and rename sets or change their subject without regenerating learning content. Written notes are editable and included in backups.

The route recommends lessons from actual checkpoint results and incomplete work. Completing a lesson requires a correct checkpoint and successful AI feedback or explicit self-assessment. Plan the route into dated tasks, launch lessons from the planner, and automatically mark linked tasks complete. Rescheduling updates existing tasks. Lesson progress, written drafts, tutor context, flashcard review dates and planner tasks persist locally and travel in backups.

Without AI, TXT/Markdown and pasted notes create a clearly labelled source route with recall practice, original sentences and self-assessment. This does not claim semantic analysis or automatic grading. The example button fills in a biology source. Existing sets gain local practice routes; AI upgrades create a separate program so the original remains available.

Swipe down on a flashcard to flip it, then swipe left to practise again or right to mark it known. Buttons and keyboard controls remain available (Down flips; Left/Right rate a revealed answer). Ctrl/Cmd+K opens navigation and material search. Mobile dialogs support swipe-down dismissal from their handle. Focus view removes surrounding navigation; Escape exits it. Native scrolling, reduced motion and keyboard focus are preserved.

Image/PDF understanding and the tutor require a server-side `OPENAI_API_KEY`; restart the server after setting it. AI sends selected source material to OpenAI. Without a key, exercises use original sentences and are labelled accordingly. Browser speech support and installed voices determine narration availability. Attachment data stays in memory; extracted source text and generated sets are stored locally.

The default model remains `gpt-4.1-mini`, configurable through `OPENAI_MODEL`. Program generation and feedback use [Responses structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs). An API key being configured does not mean its access or credits have been verified. Incomplete responses, refusals, malformed output and source quotations that cannot be found in the material are rejected before saving. Text extracted from an attachment is AI transcription and should be checked against the original. Source matching confirms a quote exists; it does not prove a generated explanation is correct.

## Verify

```powershell
node --test tests/*.test.mjs
```

With the server running and Playwright installed:

```powershell
node tests/browser-smoke.mjs
node tests/browser-ai.mjs
node tests/browser-files.mjs
node tests/browser-customize.mjs
```

For an existing Playwright installation, set `PLAYWRIGHT_MODULE` to its module directory and optionally `BROWSER_PATH` to an installed Chromium executable. The browser checks cover local study, lesson exercises, planning, persistence, language, search, timer, gestures, keyboard navigation, uploads, backup restoration and five responsive widths. AI browser tests use deterministic provider mocks, including refusals, incomplete responses, rate limits, invalid evidence and escaped malicious content. They do not validate live model quality or spend API credits. Screenshots are saved under `dist/screenshots`. The Node suite also compiles Java and validates the server's strict schemas; it needs JDK 26.

The customization suite also checks pointer/keyboard time controls, complete level choices, settings in AI requests, appearance and backup persistence, custom levels/subjects, structured tutor interactions, grounded-answer retry, notes, favorites, rename, focus/break timing and local source search.

Feature references: [School24](https://portal.school24.nl/) (subject/level navigation), [ToetsMij](https://www.toets-mij.nl/) (worked solutions and targeted practice), [Eclipse](https://tatnatyt.github.io/eclipse-website/) (command menu and interaction inspiration). No course library, paid questions, third-party branding or executable code was imported from them.
