# Fishyy Timer + Study Plan

A local-first study timer and plan-execution dashboard that remembers what you did.

## Fish shop and pond

Unused study hours carry forward at local midnight. Buying a creature reduces your balance without changing your study records. The three-hour pond goal and food still reset daily. Banked hours survive a missed goal, and an excuse pass protects the pond without adding hours. Previously expired balances cannot be reconstructed from older saves.

Buy any species repeatedly at its listed price. Each pond starts with one free koi and rainbow trout. Additional koi and trout cost two hours each. The badge on each shop tile shows how many you own.

Open **Fish shop** and choose **Place** on an owned snail, sea urchin, sea star, clam or barnacles. If you have several, select a copy by number. Drag the creature, tap a spot or use the arrow keys, then choose **Save position**. Positions are stored with the pond. Moonlight fades in between 6 and 7:30 p.m. and out between 5:30 and 7 a.m. using the device's local clock.

### Prompt to edit the style of the spreadsheet to one that matches the requirements of the app: 
- Plug the original calendar into a llm and covert. Ensure the content is not changing, simply the presentation. 

```markdown
Create a study timetable as an Excel-compatible table for importing into Fishyy Study Planner.

WORKSHEET REQUIREMENTS

- Name the worksheet exactly: Daily Plan
- Put column headers in row 1.
- Do not use merged cells, decorative title rows, blank rows between tasks, subtables, or multiple header rows.
- Each row must represent exactly one study session.
- Use plain cell values rather than formulas.
- Sort all sessions chronologically by Date and Start Time.

USE THESE EXACT COLUMN HEADERS

Date
Start Time
End Time
Subject
Topic
Planned Duration
Notes
Priority
Task Type
Exam Date

FORMATTING RULES

- Date: use YYYY-MM-DD, for example 2026-08-12.
- Start Time and End Time: use 24-hour HH:MM format, for example 18:00 and 19:30.
- Subject: use one consistent subject name throughout the workbook.
- Topic: describe the exact activity or topic for that session.
- Planned Duration: use minutes, for example 90 min.
- Notes: optional short instructions; leave blank if unnecessary.
- Priority: use High, Medium, or Low.
- Task Type: use one of:
  - Concept Revision
  - Questions
  - Past Paper
  - Error Review
  - Notes
  - Other
- Exam Date: use YYYY-MM-DD. Repeat the subject’s exam date on its study-session rows or leave blank if unknown.
- Ensure End Time minus Start Time matches Planned Duration.
- Do not place totals, weekly summaries, planned net hours, statistics, or exam countdowns in the Daily Plan worksheet.
- If a Dashboard or Summary worksheet is created, keep it separate from Daily Plan.

SUBJECT NAMING

Use consistent names such as:

- Math AA HL
- Physics HL
- Computer Science HL
- French B SL
- Chemistry SL
- English SL

Do not alternate between abbreviations such as “Math,” “Mathematics,” and “Math AA HL.”

EXAMPLE

Date,Start Time,End Time,Subject,Topic,Planned Duration,Notes,Priority,Task Type,Exam Date
2026-08-12,16:30,17:30,Physics HL,Electromagnetic Fields,60 min,Review field equations,High,Concept Revision,2026-09-20
2026-08-12,17:40,19:10,Math AA HL,Calculus – Integration Questions,90 min,Questions 1–18,High,Questions,2026-09-15
2026-08-12,19:40,20:40,French B SL,Reading Comprehension,60 min,Complete one timed passage,Medium,Past Paper,2026-09-28

Now generate my complete study timetable using this exact structure based on the following requirements:

[PASTE MY SUBJECTS, AVAILABLE STUDY HOURS, EXAM DATES, TOPICS, BREAK REQUIREMENTS, AND DATE RANGE HERE]

Return the completed timetable as an Excel workbook or CSV without changing the column names.
```

## Study plan workflow

Open `index.html` directly or publish it with GitHub Pages. The default **Today** view imports `.xlsx`, `.xls`, and `.csv` timetables, previews detected rows, maps flexible columns, and turns confirmed rows into live calendar blocks. Each import is kept as a separate calendar, so adding a new timetable preserves earlier tasks and progress; use the calendar selector on **Progress** to view one import or all calendars together. Plan data, task changes, timer segments, completion records, daily scores, exams, and analytics are stored in IndexedDB.

Each imported block preserves its original subject, topic, and duration. You can freely substitute another topic within the same subject; changing the subject is a separate confirmed override. Focused time is calculated from persisted run segments, excluding pauses, and active timers recover from saved timestamps after refresh.

The Data view provides JSON backup and restore. Importing a spreadsheet happens locally. Signing in and choosing to copy a profile sends the imported plans and study history to the user's private Google Drive app storage.

There is no build step. Publish the static files together, including `fishyy-account.js`, `calendar-session.js` and `study-pond.js`. Keep the existing HTTPS origin and repository path so returning users can reach their browser data.

Excel import uses the official SheetJS browser build from its CDN. CSV import and all stored plan/timer functionality use browser APIs; Excel import needs connectivity when the external script has not already loaded.

## Account setup and migration

1. In the Google Cloud project for Fishyy, enable the Google Drive API. Configure Google Auth Platform for Google sign-in and the `openid`, `email` and `https://www.googleapis.com/auth/drive.appdata` scopes. While in testing, add the intended test users.
2. Create or reuse a Web application OAuth client with the site's exact authorized JavaScript origin. Set `FISHYY_CLIENT_ID` in `fishyy-account.js` to the public client ID before publishing. Only the ID belongs in the browser. Keep the same Cloud project on every device. Google's [app data folder](https://developers.google.com/workspace/drive/api/guides/appdata) is specific to both the app and the signed-in account.
3. First test with a sample profile and a separate browser. Existing users can keep using Fishyy locally without signing in. No existing local profile is automatically uploaded, erased or assigned to an email address.

### Moving an existing profile

1. Start on the browser and site where your history is visible. Pause any timer, open **Data → Export backup**, and keep that file. Choose **Sign in with Google** and check the email address before accepting the first copy.
2. Check the tasks, timer history, goal and pond. The signed-in profile has separate browser storage. **Sign out** returns to the original local profile. Calendar authorization, pending event deletions and sync configuration stay device-specific.
3. On another device, use the same Google account and site. Sign-in opens the saved profile. The other device's local history stays separate. If your oldest device was not the first one you signed in on, use **Copy this device to an existing account** from its local profile. This saves a new version without merging the histories. Use **Account versions** to open a prior copy.
4. **Save to account** before changing devices. Fishyy checks for changes every minute in a visible tab while timers are stopped or paused. Expired access requires **Renew sign-in**. Opening another saved version or signing in again loads changes from other devices. This is versioned saving, not live collaboration. Concurrent saves create separate files. A detected conflict pauses automatic uploads.

Account versions include plans, exams, imports, scores, timers, goals, pond progress and non-Calendar settings. Each snapshot is limited to 5 MB. Previous versions remain in Drive and count toward storage. The picker shows the most recent 30 and earlier device copies. Sign-out leaves device copies available locally for recovery. Use a private browser profile. Signing out or clearing a plan does not delete earlier Drive versions. Keep local backups, especially before changing browsers, removing app access or clearing site storage.

## Google Calendar two-way sync

Open **Data → Google Calendar**, enter a Google OAuth web client ID, leave the Calendar ID as `primary` (or enter another writable calendar ID), save, and connect. Imported study blocks are then created in Google Calendar. Moving, resizing, renaming, or deleting a linked event is pulled into Fishyy; Fishyy task, schedule, status, and import-group deletion changes are pushed back to Google.

To configure Google Cloud:

1. Enable the Google Calendar API for the project.
2. Configure the OAuth consent screen.
3. Create an OAuth 2.0 Client ID with application type **Web application**.
4. Add Fishyy's exact HTTPS origin (for example, its GitHub Pages origin) or local development origin to **Authorized JavaScript origins**.
5. Paste the resulting `*.apps.googleusercontent.com` client ID into Fishyy's Data view.

Google sign-in requires HTTPS or `http://localhost`. With automatic sync enabled, Fishyy sends saved edits immediately and checks Google every five seconds while the tab is visible. It also checks when you return or regain your connection. Closing Fishyy stops sync.

### Remember Calendar on a trusted device

Deploy `calendar-session.js` alongside `index.html`. Under **Data → Google Calendar**, check **Remember on this trusted device**, save settings and connect. If already connected, saving remembers the current session. On GitHub Pages alone, reopening reuses access until Google's token expires, typically in about an hour. Google requires a user gesture for a new [browser token](https://developers.google.com/identity/oauth2/web/guides/use-token-model).

Remembering is optional. Fishyy encrypts the credential with a non-exportable browser key in a separate IndexedDB database excluded from backups. Anyone with access to this browser profile or scripts running on the same origin can still use the session. Only enable it on a private device and trusted origin. Disconnect clears the remembered session and attempts to revoke Google access. Clearing site data also removes local study data, so export a backup first.

### Automatic renewal across days

The optional `calendar-worker.mjs` handles Google's [authorization code flow](https://developers.google.com/identity/oauth2/web/guides/use-code-model). It exchanges codes and renews access without receiving study tasks. The browser receives an encrypted renewal ticket. Treat it like a credential. No database is required on the Worker.

1. Create a Cloudflare Worker using the contents of `calendar-worker.mjs`. Use a dedicated Google web OAuth client. Set its authorized JavaScript origin and authorized redirect URI to the Fishyy page origin, for example `https://mt-kurade.github.io`, without the repository path.
2. Set Worker variables `APP_ORIGIN` to that exact origin without a trailing slash and `CLIENT_ID` to the same client ID as Fishyy. Add **Worker secrets** `CLIENT_SECRET` from Google Cloud and `SESSION_KEY` containing a new base64-encoded 32-byte random key. Generate the key locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`. Never put secrets in GitHub, chat, the HTML or browser settings.
3. Deploy the Worker. Set `CALENDAR_RELAY` at the top of `calendar-session.js` to your Worker's public HTTPS URL and publish the updated browser files. Only use a Worker you control.
4. In Data, enable remembering, save and connect. If Google only grants temporary access, disconnect and reconnect to grant offline access. External OAuth apps in [Testing](https://developers.google.com/identity/protocols/oauth2#expiration) typically receive seven-day refresh tokens for Calendar. Revocation, expiration or changing the Worker key requires connecting again.

## Why this exists

Most timers only care about the number currently ticking on the screen. The second you close the tab, that information is gone, you have no idea if you studied more this week than last, whether Tuesdays are secretly your worst day, or if that "quick 20-minute review" has quietly become your most time-consuming habit.

Fishyy Timer was built to fix that. The point isn't just to time a study session, it's to build up a real, honest record of *when* you study, *what* you study, and *how consistently* you actually show up. Once that record exists, patterns show up on their own: streaks, slumps, the subjects you keep avoiding, the days that quietly disappear. Awareness first, improvement second, you can't fix a habit you can't see.

The timer works without an account. You can keep your data in your browser or opt in to Google Drive account saves.

## The timer itself

At its core it's a stopwatch (or a countdown, if you'd rather work backward from a fixed block of time). Nothing fancy, start, pause, reset, but a few things make it more useful than a plain timer:

- **Laps as study blocks.** Instead of one undifferentiated slab of time, you break a session into named chunks as you go — "chapter 5," "problem set," "review." Each one gets logged with its own duration.
- **Quick tag chips.** When you go to name a block, your most-used tags show up as one-tap buttons. This matters more than it sounds like, the whole stats system downstream depends on your tags being consistent, and typing "Physics" slightly differently five times in a row will quietly fragment your data. The chips are there to stop that from happening.
- **A pop-out timer.** Click the pop-out button and the clock detaches into its own small window (using Document Picture-in-Picture where the browser supports it, falling back to a regular popup otherwise), handy for keeping the timer visible while you work in another app.
- **Keyboard-first controls.** Space to start/pause, L to lap, R to reset, arrow keys to nudge the time, F for fullscreen, P to pop out, S for stats.

## Sessions, history, and the calendar

Every day you study gets bundled into a "session",  a running log of that day's blocks, viewable and editable later. You can:

- Browse past sessions in the sidebar, grouped by day.
- Open any day and see exactly what you worked on and for how long.
- Edit history after the fact, rename blocks, delete ones that don't belong, drag to reorder, or merge several blocks into one, in case you tagged something wrong or want to clean things up.
- Switch to the **calendar tab** for a day-by-day timeline view — literally seeing your study blocks laid out against the clock, with gaps (pauses) shown as empty space. The block that's currently running grows in real time and glows red at the edge so you can tell at a glance that it's live.

None of this needs the internet. It's all `localStorage` under the hood, sessions are kept for roughly the past year, so the longer-term stats actually have something to work with.

## The stats page

This is the part that turns "I studied today" into "here's what my studying actually looks like." Open it from the corner button or just hit `S`.

**At the top**, four numbers you can take in at a glance: total sessions logged, total time studied, your current streak, and your best single day ever.

**The activity heatmap** is a GitHub-style contribution graph, a year of little squares, darker or lighter depending on how much you studied that day. You can flip between "last 365 days" and specific calendar years, hover any square to see the date and time studied, and click one to jump straight into that day's full session detail. It's the fastest way to see the shape of a habit: are you consistent, or do you go quiet for a week and then cram?

**The study analysis panel** is where the tags earn their keep. It breaks down your time by subject/tag as a donut chart with percentages, plus a bar chart you can flip between Last 7 days, Weekly, Monthly, or Yearly views (with arrows to page backward and forward through history). This is the "am I actually splitting my time the way I think I am" check, it's very easy to *feel* like you're studying everything evenly and be wildly wrong about it.

**The daily goal bar**, back on the main timer screen, is the small nudge that ties it all together,  set a target number of minutes, and watch the bar fill in as you go. Combined with the streak counter sitting right above the clock, the idea is that awareness doesn't live in a separate dashboard you forget to check, it's part of the timer itself.

## Worth knowing

- Tags are grouped case-insensitively ("physics" and "Physics" count as the same tag), but not fuzzily, "Chem" and "Chemistry" will still be treated as two different tags. The quick tag chips are the main defense against this; there's no full tag-merging tool yet.
- Use **Data → Export backup** before clearing browser data or switching devices. Check that your latest account save completed if you use Google Drive.
- Around a year of history is kept before older entries start rolling off, which is enough for the yearly heatmap to actually mean something without the storage growing forever.
