# Teacher setup: student progress in a Google Sheet

The lab has a **student version** and a **teacher version**:

- **Students**: **Unit 0** (the foundations, Topics 1–10) is always open, in any order. From **Unit I** on, topics
  open one at a time, starting with Topic 11: each next topic opens when the student finishes **70%** of the exercises
  (Predict + Calculate + Code) of the topic before it. The topic list shows the open topics and only the **next** locked
  one; the topics after it are hidden until they come up (`COURSE.freeUnits` in `js/course.js` sets which units are free).
  A finished topic stays finished, even after "Reset".
- **Teacher**: press **🔓 Unlock all** at the top of any topic (or open `teacher.html`) and enter the teacher PIN.
  Every topic and every answer key opens on that device, with no rules. Press **Lock again** to go back to the student version.

To see **which student finished how many topics**, connect a Google Sheet once (about 10 minutes, free).
Until you do, each student's progress stays only in their own browser.

## 1 · Make the sheet and the script

1. Open <https://sheets.google.com> with the Google account that should own the data, and make a **blank sheet**.
   Name it, for example, `U23ADT408 lab progress`.
2. In the sheet: **Extensions → Apps Script**.
3. Delete everything in the editor, then paste the whole of `tools/teacher_sheet.gs` from this project.
4. If you changed the teacher PIN, change `const KEY = '2580';` to the new PIN.
5. Press **💾 Save**.

## 2 · Publish it as a web app

1. **Deploy → New deployment**. Click the ⚙ next to "Select type" and choose **Web app**.
2. Set **Execute as: Me** and **Who has access: Anyone**. (Students do not sign in, so it must be "Anyone".)
3. Press **Deploy**. Google asks you to **Authorize access**: choose your account → *Advanced* → *Go to … (unsafe)* → **Allow**.
   (The warning appears for every personal script. It only lets the script write to this one sheet.)
4. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.

## 3 · Put the link in the lab

1. Open `js/course.js` and find the line
   `COURSE.sheet = '';`
2. Paste the URL between the quotes:
   `COURSE.sheet = 'https://script.google.com/macros/s/AKfy…/exec';`
3. Raise `ver` in the same file by one (for example `'16'` → `'17'`) so students' browsers fetch the new file.
4. Upload the site to Render again.

## 4 · Check it

1. Open the lab as a student (a private / incognito window), type a test name and register number, and answer a few exercises.
2. A row appears in the **Progress** tab of the sheet a few seconds after you register. New answers reach it within
   2–8 minutes, and at once when a topic is finished or the tab is closed.
3. Open `teacher.html` (link at the bottom of the home page), enter the PIN: the student appears in the table.
   Click a student to see the % of every topic. **Download CSV** saves the table for Excel.

## 5 · Updating the script (same link)

When `tools/teacher_sheet.gs` changes (version 2 adds **Delete** and the **Open Google Sheet** button; version 3 is
for the 48-topic course):

> **Version 3 is required since Dec 2026.** Three machine-learning basics topics (8–10) were added to Unit 0, so the
> old topics 8–45 are now 11–48. Until the script is updated, the lab keeps each student's progress in their browser
> and sends nothing, so the sheet never mixes old and new numbers. Update the script **before or together with**
> uploading the new lab. The first time version 3 runs, it inserts the 3 new columns after T7 and moves the old
> columns and the "Current topic" numbers by itself. Students' browsers move their own saved progress too.

1. Open the sheet → **Extensions → Apps Script**, select everything in the editor, delete it, paste the new file, **💾 Save**.
2. **Deploy → Manage deployments** → select the web app → **✏ Edit** → *Version*: **New version** → **Deploy**.
   (Do not use "New deployment": that makes a new link.)
3. Reload `teacher.html`. The yellow "Update the Apps Script" note disappears and the 🗑 buttons work.

The student rows are in the tab called **Progress** (bottom of the sheet). Version 2 moves it to the first tab
and removes the empty "Sheet1".

## Good to know

- One row per **register number**. If a student uses two computers, the sheet keeps the best % of each topic.
  (The topic locks are per browser, so on a new computer the student finishes the topics again, or the teacher unlocks.)
- While a student works, the lab sends one small update every 2–8 minutes (a random moment for each student, 5 minutes
  on average), plus one at once when a topic is finished or the tab is closed. With 300 students working together that is
  about one update a second, which the sheet can take. So in a full class the sheet may run a few minutes behind.
  Every update carries the student's whole progress, so if one is lost the next one fills the gap.
- If you edit the script later, use **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy**,
  so the same URL keeps working.
- This is a classroom lock, not exam security: a student who knows browser developer tools could get around it,
  and the 4-digit PIN can be found from the page code. Do not use it for marks that matter.
- Students' names and register numbers go to your Google Sheet only. Anyone with the web-app URL can send rows,
  but only someone with the PIN (KEY) can read them.
- **📘 Unit notes.** The dashboard tab **📘 Unit notes** has the semester-exam notes of every unit that is ready:
  👁 View (a page to read or print), ⬇ PDF, ⬇ PPT and 🔗 Copy link. Every topic has exam notes in an easy-to-read layout
  (usually 3–4 pages), then a Python program with its real output; the PPT is a short revision deck (2 slides a topic). The links work for anyone who has them, so share them when you choose. In the lab,
  a student sees a unit's notes when they finish the unit's last topic, the same time the unit project opens.
