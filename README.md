# Fishyy Timer 🐟

A study timer with a little pixel pond. Pick a task, hit **Start**, and let the fish keep you company. The time you spend studying earns you more fish.

<p align="center">
  <img src="docs/pond.gif" width="100%" alt="Pixel fish swim through swaying pond grass while sunlight shimmers through the ripples above a clam and a sea star.">
</p>

[Start studying](#your-first-session) · [See Today](#whats-on-for-today) · [Visit the fish shop](#a-pond-of-your-own) · [Get the spreadsheet prompt](#bring-your-own-timetable) · [Save and sync](#save-and-sync)

## Your first session

Open `index.html` in your browser. You can start right away without an account.

1. **Pick a pace.** Open **Timer** and start the stopwatch, or set a countdown if you've got 20 minutes before dinner. Press **P** to keep a small timer beside your notes.
2. **Give the session a little context.** Hit **L** to mark a lap when you switch from reading a chapter to trying practice questions. Reuse a recent tag to keep your subjects together.
3. **Look back when you're curious.** Press **S** for the activity heatmap and a breakdown by subject. Click a day to see where the time went.

<details>
<summary>Timer shortcuts and session history</summary>

| Key | Action |
| --- | --- |
| Space | Start or pause |
| L | Mark a lap |
| R | Reset |
| Arrow keys | Adjust the time |
| F | Toggle fullscreen |
| P | Pop out the timer |
| S | Open stats |

In the timer sidebar, open a past session to rename, reorder, merge or delete blocks. The timer's calendar shows gaps between runs. Set a daily target under the clock and watch the bar fill as you go.

Tags ignore capitalization, so “Physics” and “physics” stay together. “Chem” and “Chemistry” get separate slices of the chart. Timer history goes back roughly a year.

</details>

## What's on for Today?

Say you've set aside 45 minutes for physics, then a few maths problems and a bit of French. Head to **Today**, choose **Schedule task** for each one, and hit **Start** on the first. Fishyy keeps an eye on the time and gives you a rough idea of when you'll be done.

![Today shows a physics session in progress alongside the morning plan for physics, maths and French](docs/today.png)

See how the purple block on the right is a little shorter? That's the 25 minutes you've spent on the roller coaster problem so far. The left side shows what you planned, and the right fills in as you go.

If you stop to make tea, hit **Pause**. When you come back and resume, the break shows up as stripes inside the same block. Only the minutes you worked count toward focus time.

## A pond of your own

<p align="center">
  <img src="docs/pond-day.png" width="49%" alt="Sunlight ripples through turquoise water behind the Fishyy stopwatch and pixel fish">
  <img src="docs/pond-night.png" width="49%" alt="Moonlight falls across the same pond as a little blue fish sleeps beside the timer">
</p>

<p align="center"><em>Same pond, a few hours later.</em></p>

You start with a koi and a rainbow trout. Sunlight moves across the water, the grass sways, and the pond slowly turns deep blue as evening settles in. The light follows your device's clock, with dusk from 6 to 7:30 pm and dawn from 5:30 to 7 am.

### A little window shopping

<p align="center">
  <img src="docs/fish-shop.png" width="424" alt="Fish shop with pixel koi, bluegill, a striped zebra danio and more, with 8 hours and 30 minutes to spend">
</p>

The hardest decision after a study session might be whether to spend two hours on another koi or save up for a manta ray. Then again, look at that tiny kuhli loach.

Open **Fish shop** to see what you can bring home. The number in the corner of each tile tells you how many you already have. You can get a whole school of your favourites, and any hours you don't spend roll over to tomorrow. Spending them leaves your study record intact.

**Give a snail a good spot.** In **Fish shop**, choose **Place** on a snail, urchin, sea star, clam or cluster of barnacles. Pick a copy, then drag it, tap a spot or use the arrow keys. Choose **Save position** when it looks right.

**Taking a day off?** The three-hour pond goal and food reset daily. An excuse pass keeps your pond safe for the day without adding study time. Your banked hours survive a missed goal, though older saves can't recover hours that already expired.

## Bring your own timetable

Open **Import** and choose an Excel or CSV file. Preview the rows, match the columns and confirm. Each import gets its own calendar, so you can keep last term's progress and start a fresh plan. In **Progress**, switch between one calendar and all of them.

Fishyy keeps the original subject, topic and duration. You can swap topics within a subject or confirm a change of subject. If you refresh mid-task, the timer picks up from its saved timestamps.

If your spreadsheet needs a tidy-up, copy the prompt below and add your timetable at the end. Ask for the layout to change while keeping your tasks and times intact.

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

## Save and sync

Fishyy saves your work in this browser. **Data → Export backup** gives you a JSON file you can restore later. Make a copy before clearing site data or switching browsers.

- **Studying on two devices?** Sign in with Google and choose whether to copy your local profile to private Google Drive app storage. Use **Save to account** before switching devices. Your original local profile stays on this browser.
- **Want your study blocks in Google Calendar?** Connect it separately under **Data → Google Calendar**. Linked events sync both ways while Fishyy is open. Calendar access is specific to each device.

<details>
<summary>Move an existing profile and recover earlier versions</summary>

1. Start on the browser and site where your history is visible. Pause any timer, open **Data → Export backup**, and keep that file. Choose **Sign in with Google** and check the email address before accepting the first copy.
2. Check the tasks, timer history, goal and pond. The signed-in profile has separate browser storage. **Sign out** returns to the original local profile. Calendar authorization, pending event deletions and sync configuration stay device-specific.
3. On another device, use the same Google account and site. Sign-in opens the saved profile. The other device's local history stays separate. If your oldest device was not the first one you signed in on, use **Copy this device to an existing account** from its local profile. This saves a new version without merging the histories. Use **Account versions** to open a prior copy.
4. **Save to account** before changing devices. Fishyy checks for changes every minute in a visible tab while timers are stopped or paused. Expired access requires **Renew sign-in**. Opening another saved version or signing in again loads changes from other devices. This is versioned saving, not live collaboration. Concurrent saves create separate files. A detected conflict pauses automatic uploads.

Account versions include plans, exams, imports, scores, timers, goals, pond progress and non-Calendar settings. Each snapshot is limited to 5 MB. Previous versions remain in Drive and count toward storage. The picker shows the most recent 30 and earlier device copies. Sign-out leaves device copies available locally for recovery. Use a private browser profile. Signing out or clearing a plan does not delete earlier Drive versions. Keep local backups, especially before changing browsers, removing app access or clearing site storage.

</details>

<details>
<summary>Run Fishyy locally or host your own copy</summary>

Open `index.html` directly or publish the static files on GitHub Pages. Google sign-in needs HTTPS or `http://localhost`. Planner records live in IndexedDB. Spreadsheet imports run locally, and copying a profile to Drive includes the imported plans and study history.

There is no build step. Publish the static files together, including `fishyy-account.js`, `calendar-session.js` and `study-pond.js`. Keep the existing HTTPS origin and repository path so returning users can reach their browser data.

Excel import uses the official SheetJS browser build from its CDN. CSV import and all stored plan/timer functionality use browser APIs; Excel import needs connectivity when the external script has not already loaded.

### Set up Google sign-in

1. In the Google Cloud project for Fishyy, enable the Google Drive API. Configure Google Auth Platform for Google sign-in and the `openid`, `email` and `https://www.googleapis.com/auth/drive.appdata` scopes. While in testing, add the intended test users.
2. Create or reuse a Web application OAuth client with the site's exact authorized JavaScript origin. Set `FISHYY_CLIENT_ID` in `fishyy-account.js` to the public client ID before publishing. Only the ID belongs in the browser. Keep the same Cloud project on every device. Google's [app data folder](https://developers.google.com/workspace/drive/api/guides/appdata) is specific to both the app and the signed-in account.
3. First test with a sample profile and a separate browser. Existing users can keep using Fishyy locally without signing in. No existing local profile is automatically uploaded, erased or assigned to an email address.

</details>

<details>
<summary>Set up two-way Google Calendar sync and automatic renewal</summary>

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

</details>

## A little note on ownership

Fishyy is free to use for personal study and non-commercial teaching. Feel free to explore the code, tinker with a private copy or send a friend a link to this repo.

Please get written permission before selling or monetising Fishyy, publishing your own version or using the fish art in another project. The [full license](LICENSE) covers the details, including what you can do with the artwork.

© 2026 Mt-kurade. All rights reserved except as described in the license.
