# Marks Calculator page and menu update

## What you will get

1. A new **Marks Calculator** button in the top menu, right after Contact Us. It opens a new page at `/marks-calculator`.
2. The calculator works for **any exam**, not only CET.
3. The top menu links (Home, About Us, Contact Us, Marks Calculator) move to the **right side**, with a cleaner header design.
4. Nothing else on the site changes. No backend: all exams and answer keys are sample data, like the rest of the site.

I could open the link you sent and read your PDF, so the recording is not needed.

## How the calculator works

The same three steps as the reference site, in our own design and our own words.

```text
Step 1  Your details        Step 2  Your answers        Step 3  Marks and review
```

**Step 1: Your details**
- Choose **Central** or **State**.
- State: pick the **state** from a dropdown, then the **exam** from a dropdown of that state's exams.
- Central: pick the **exam** straight from a dropdown.
- Roll number.
- If the exam has several shifts, pick your **shift** (date, time, paper code). If it has one shift, this step is skipped.
- If the exam has several booklet sets, pick your **set** (A, B, C, D). If not, this is skipped.
- Category (General, EWS, OBC, SC, ST), only for exams that have a qualifying mark.

**Step 2: Your answers**
- A bubble sheet with every question of that exam: A, B, C, D, plus "Not attempted" where the exam uses it.
- Jump links for each block of questions (1-10, 11-20 ...), a counter of how many are filled, and Clear all.
- Answers are kept on the visitor's own device, so a refresh does not lose them.

**Step 3: Marks and review**
- Total marks, percentage, and right / wrong / skipped counts.
- Qualified or not for the chosen category, and how many marks short or over.
- Every question as a small box showing your answer and the correct answer, with filters All / Right / Wrong / Skipped.
- A note that the result is based on the provisional answer key.
- "Previous results" list on the device, to reopen an earlier check.

Below the calculator: the chosen exam's marking rules (questions, marks per right answer, negative marking, qualifying marks) and a short "How it works" section.

## Each exam has its own rules

Every exam in the calculator carries its own settings, so the page adapts by itself:

| Setting | Example |
| --- | --- |
| Number of questions | 100, 120, 150 |
| Marks per right answer | +1, +2 |
| Negative marking | 0, 0.25, one third |
| Shifts | one, or several with date and time |
| Booklet sets | none, or A to D |
| Qualifying marks by category | 40% / 35%, or none |

Sample exams to start with: about 6 central (for example SSC CGL, RRB NTPC, IBPS Clerk) and a few for each of several states (for example Rajasthan CET, UP Police Constable, Bihar BPSC TRE). Answer keys are made-up sample keys until you give real ones.

## Not copying the other site

Same idea and steps, but the page uses this site's navy-on-white look, its own layout, its own wording and its own icons. No text, images, slip pictures or symbols are taken from the reference site.

## Left out for now

- **OMR photo scan**: reading a photo of an OMR sheet needs a backend, so it is not included. Visitors tap the bubbles.
- **Download PDF / share scorecard image**: left out to keep this change small. I can add them next if you want.
- Reading the question text for each question (needs real question papers).

## Menu change

- Logo stays on the left.
- Home, About Us, Contact Us, Marks Calculator sit on the right, followed by Login and Register.
- Marks Calculator is slightly highlighted so visitors notice it.
- On phones, the same four links are in the menu button.

## Technical details

- New route `src/routes/marks-calculator.tsx` with its own title, description, canonical and `staticData.sitemap: true`.
- Sample exam settings and keys in `src/data/calculator-exams.ts`; scoring rule in `src/lib/marks.ts` (pure function: answers + key + rules to totals), with a test in `src/test/marks.test.ts`.
- Step, scope, state and exam live in the route's search params (shareable, back button works); answers and previous results in device storage, read after hydration.
- UI in `src/components/marks-calculator/` using existing Select, Button and tokens from `src/styles.css`; no hard-coded colours.
- `src/components/site-header.tsx`: add the nav entry, move nav to the right, restyle.
- State list reuses the states already known to `StateMap`.
- AGENTS.md: one rule for where calculator exam settings and scoring live.
