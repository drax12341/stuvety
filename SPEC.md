# Stuvety specification
Dutch-first local Java 26 study workspace, with English interface. Original visual design inspired by the requested reference apps.
Build sequence: import -> study sets -> practice and explanations -> planner -> download.
Import pasted text, TXT/Markdown, PNG/JPEG/WebP and PDF. Image/PDF understanding and free tutor need a server-side OpenAI API key. Offline mode uses source sentences for extractive summaries and cloze practice; never presents these as AI understanding.
Includes saved library, backup import/export, quiz scoring, card review scheduling, reading speed, narrated animated slides, focus timer, dated tasks, Dutch/English, reduced motion and keyboard support. No accounts or generated movie files; educational animations are narrated slides. No claim to universal knowledge.
Privacy: localStorage for study sets; attachment retained in memory only; AI sends selected source to OpenAI with store:false. Keys only in server environment. Bind localhost; reject foreign origins/hosts; fixed API destination and static file allowlist; size and concurrency limits; render untrusted output as text.
Design: white, mist #F8FAFC, ink #243449, blue #3E63DD, mint #E1F3EB, lilac #EFEAFB. Humanist system sans, restrained heading scale, layered study-note illustration, quiet sidebar, concise copy. Dashboard combines source input with real review counts and upcoming tasks. No fabricated activity or prepopulated personal library. Responsive layouts verified at 320, 375, 768, 1024 and 1440 pixels.
Acceptance: core generation/schema/review tests, Java compile and JSON escaping check, HTTP guard checks, desktop/mobile browser flow, runnable downloadable ZIP.
Build: powershell -ExecutionPolicy Bypass -File build.ps1
Test: node --test tests/core.test.mjs
Run: java -jar dist/stuvety.jar

## Interactive learning programs

Build order: source analysis -> learning program -> learner feedback -> interaction polish.
Keep existing study sets, flashcards, quizzes, planner and backup compatible. Use the supplied Stuvety book-and-spark branding. Reference ToetsMij for level/subject selection, worked solutions and exam practice; School24 portal is access limited. Eclipse supplies interaction inspiration (command palette, progress, responsive motion), not its assets or Minecraft content.

An AI-generated program includes source-grounded concepts, prerequisites, source evidence, learning objectives, explicit coverage limitations and 1–8 sequenced lessons. Each lesson has a short explanation, a worked example with revealable steps, a sequence-building exercise, a checkpoint with hints and a written application question with an explicit rubric. The learner sets level, goal and session length. The route recommends unfinished lessons and topics needing more practice using actual recorded answers. Counts and progress must survive reload and backup. No invented grades or mastery claims from reading alone.

Text-only local mode uses extracted sentences and cloze questions, clearly labelled as a source-based practice route. It does not pretend to infer concepts, provide semantic analysis, or grade written answers. Existing sets gain local routes without deleting their data. AI modes use Responses structured outputs with strict schemas, bounded input, timeout, refusal/incomplete handling, source anchoring and escaped rendering. API key stays in the server environment. AI feedback is labelled provisional; self-assessment remains available.

Interactions: swipe down to flip a flashcard, swipe left/right to rate a revealed answer; always retain buttons and keyboard equivalents. Ctrl/Cmd+K searches navigation and saved sets. Mobile dialogs have a swipe-down handle and close button. Respect reduced motion, native scrolling, visible focus, readable type, and 320px layouts. Destructive gestures are excluded.

Acceptance: meaningful pure tests for program schema, quoted evidence, dependency validation, persisted answer progress, recommendations, scheduling and provider response failures; real-browser flows for route, lesson exercises, feedback, gestures and command menu; mock AI success/refusal/incomplete/error contracts without spending user credits; compile Java, verify HTTP protections and package runnable JAR/ZIP. Live AI validation requires a configured server key and is reported separately. Lesson schedules link back into the program, completion updates linked tasks, rescheduling avoids duplicates, and backup restoration preserves these relationships.

## Personal workspace and tutor expansion

The study duration is a real 5–120 minute range slider with numeric entry and presets, keyboard support and live output. School selection covers every VMBO bb/kb/gl/tl year 1–4, HAVO 1–5, VWO and gymnasium 1–6, practical education, MBO levels and higher education, plus a custom level and custom subjects. Saved defaults include time, level, goal, difficulty, explanation style, coaching style, exam date and additional learning instructions; generation and tutor requests consume these settings.

Workspace customization includes light/dark/system appearance, accent choices, reading size, comfortable/compact density, readable font, reduced motion and focus/break lengths. Values are bounded, persisted and included in backups. A default restores only preferences; no study data is removed.

The tutor supports explanation, hints, worked steps, examples, Socratic questions and checking reasoning. Responses contain a concise answer, expandable steps, an example, a check question, clickable follow-ups and verified source quotes where applicable. Conversation, drafts and learner notes persist; answers can be saved as notes, copied or read aloud. Source search works locally and is explicitly distinguished from AI answers. Request failure preserves questions and supports retry. Existing answer-only messages remain readable. The AI stays server-key based with strict structured responses, bounded context and source grounding.

## GitHub Pages deployment

Publish repository `drax12341/stuvety` using Pages on `main:/docs`, with no paid hosting or dependency on the creator's PC. Generate only browser assets into `docs/`, keep paths relative for `/stuvety/`, and include `.nojekyll`. Static mode must make zero backend requests and accurately explain that Java/AI requires a separate server. Preserve the Java-backed source version for local use. Publish no credentials, IDE files, browser backups or personal workspace data. Validate the generated site at a subpath and smoke-test the live deployed URL before reporting success.

## Three language and education modes

Provide complete Dutch, English and Hungarian UI catalogs, localized dates/numbers/speech and explicit language selection. Language defaults to the relevant education mode (NL, Hungary, international); allow a different school system without changing interface language. Keep user-authored sources, answers, notes and existing AI content unchanged. Regenerate only local route scaffolding in the selected UI language, retaining source evidence and progress IDs. New AI requests include language, curriculum, exact school type/year and subject; Hungarian responses must use natural Hungarian with accents. Never equate Hungarian routes to HAVO/MBO or claim official curriculum coverage from a source alone.

Use official Eurydice Hungary structure/subject references and Dutch Rijksoverheid/Examenblad references. Cover Dutch common/optional arts, civics, languages, mathematics variants, science and vocational profiles, with CKV, maatschappijleer and informatica explicit. Hungary includes általános iskola 1–8, 4/6/8-year gimnázium routes, language preparation, technikum, szakgimnázium, vocational and higher education choices; distinguish optional extended grades. Catalogs remain suggestions, not a claim that every school offers every subject. Keep custom entries. Add localized computer-science topics and original starter sources in all three languages.

Visual direction: retain Stuvety's blue/ink identity, add an animated learning constellation and drifting background structure, interactive subject chips and restrained motion in controls, dialogs and route changes. Respect manual/OS reduced motion, pause background rendering in hidden tabs, avoid scroll hijacking and keep reading surfaces quiet. Verify Hungarian catalog coverage, language-specific subjects/levels, persisted mode changes, Hungarian AI payload/prompt, preserved learner content, CS starter generation, accessibility and all responsive widths, then deploy and smoke-test Pages.

Library controls add favorites, sort, type filters and broader search. Learners can rename sets and edit notes without regenerating or deleting program progress. Motion responds to interaction and respects reduced-motion settings. Verify request settings, full level coverage, slider pointer/keyboard behavior, customization persistence and backup, tutor success/error/retry, source search and notes in real browsers; retain all prior study tests.
