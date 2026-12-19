# DropSpot: admin link, settings, feedback board and terms (plan)

Written on 19 December 2026. **The plan is agreed. All four steps are built. The terms wording waits for your approval before it goes live.** Each feature is built, tested and finished before the next one starts.

How code is written is in [development-guide.md](development-guide.md).

## 1. In short

| # | Feature | What it does | Costs us |
|---|---|---|---|
| 1 | **Admin link** | People on the team see an "Admin" link in the app | ₹0 |
| 2 | **Settings** | One page for theme, emails, your data, log out and deleting your account | ₹0 |
| 3 | **Feedback board** | Logged-in people report bugs and ideas on a shared board. Editors and super admins move them along, and the reporter is emailed | ₹0 (uses our database and emails) |
| 4 | **Terms page** | Simple rules for using DropSpot and for what people send us | ₹0 |

Build order: **1, 2, 3, 4.** Feature 2 adds the email switches that feature 3 needs, so it comes first.

## 2. Admin link

**What people see**
- On desktop, an **Admin** link at the bottom of the left sidebar, only for people on the team (editors, contributors) or in `SUPER_ADMIN_EMAILS`.
- On phones, the dock is full (Explore, Collections, Profile and +), so the link is in Settings, as an "Open the admin" button in a "DropSpot team" section. It shows on desktop Settings too.
- Everyone else never sees it.

**How it works**
- A small route, `/api/admin-access`, says whether the logged-in person is on the team, using `getAdminUser()`. The browser asks it once after login.
- It's a route, not part of the app layout, because the layout is built ahead of time for speed. Reading the login there would make every page slower.
- The super admin list stays secret on the server. The browser only learns "yes" or "no".
- The admin pages still check access themselves, as now. The link is only a shortcut.

**Guide change:** "The admin isn't linked from the app" becomes "the admin is linked only for the team". Search engines still skip it.

**Done when:** a team member sees the link and it opens `/admin`; a normal user and a guest don't see it.

**Built:** `app/api/admin-access/route.ts`, `hooks/use-is-team-member.ts` (asks once per login and remembers it while the page is open; if the check fails, no link), the icon link above Share in `app-left-sidebar.tsx`, and `components/settings/admin-link.tsx` (moved from Profile to Settings in step 2).

## 3. Settings

A new page at `/settings`. **Profile** keeps what's about you and your map: name, stats, favourite vibes and home. **Settings** gets the rest.

| Section | Guest | Logged in |
|---|---|---|
| **Theme** (moved from Profile) | ✅ | ✅ |
| **Emails**: switches for "When a place I suggested is added" and "Updates on my feedback" | — | ✅ |
| **Your data**: **Download my data** and **Clear my data** (moved from Profile) | ✅ (this device) | ✅ (account) |
| **Admin** link (moved here from Profile) | — | Team only |
| **Log out** (moved from Profile) | — | ✅ |
| **Delete my account** | — | ✅ |
| Links to the privacy policy and terms | ✅ | ✅ |

**How to reach it:** a gear button on Profile, on every screen size, and a Settings link at the bottom of the desktop sidebar.

**Emails**
- Both switches start on. They're saved in the account: new columns `email_suggestion_updates` and `email_feedback_updates` on `profiles`.
- Login code emails can't be turned off, and the page says so.
- Emails to the team (new suggestion, new feedback) aren't switches here. Team members get them because of their role.
- Only switches for emails that exist. No "for later" options.

**Download my data**
- A JSON file of everything we keep about you: spots, lists, own places, favourite vibes, home, your suggestions, your feedback and your email settings.
- Guests get what's in this browser.
- This is new. It lets people see what we keep, which India's data protection law (the DPDP Act) expects.

**Delete my account**
- A confirmation step: type DELETE, then press **Delete my account**. It can't be undone.
- It deletes the login through Neon Auth's delete-account endpoint. The database removes the profile, spots, lists, own places, suggestions, email settings and feedback with it, because every table hangs off the login.
- A place someone suggested that is already on DropSpot stays. It's DropSpot's place now, with no link to them.
- It logs them out and clears this browser.
- The privacy page changes from "email us to delete your account" to "use Delete my account in Settings".
- **To check first:** whether Neon Auth's delete needs switching on in the Neon Console, and whether it asks for a recent login. If it does, the page says "Log in again to delete your account" and sends them through login.

**Done when:** every row in the table works for a guest and a logged-in user, on phone and desktop, in light and dark mode. Profile no longer has these sections.

### Step 2 as built

- **Page:** `app/(app)/settings/` with `components/settings/`: `settings-content.tsx` joins the sections; `theme-picker.tsx`, `email-settings.tsx`, `your-data.tsx`, `admin-link.tsx`, `log-out-button.tsx`, `delete-account.tsx` and `delete-account-modal.tsx` are one section each. `clear-data-modal.tsx` moved here too. The section layout, used by Profile and Settings, is now `components/shared/page-section.tsx`.
- **Emails:** only "When a place I suggested is added" for now, as `profiles.email_suggestion_updates` (migration `0008_add_email_settings.sql`). "Updates on my feedback" and its column come with the feedback board, because that email doesn't exist yet. `emailSuggestersAboutPublish()` skips people who turned it off.
- **Download my data:** logged in, `/api/account/export` sends a `dropspot-data.json` file with the account's name and email, spots, lists, own places, favourite vibes, home, suggestions (without the team's decline reason) and email settings. Guests get a file made in the browser from `getLocalData()`.
- **Delete my account:** `DELETE /api/account` calls `deleteAccount()`, which deletes the person's row in Neon Auth's own user table in our database. Its sessions and our tables go with it, because every one of them references it with "on delete cascade" (checked on dev). Then the browser clears its data and logs out. This doesn't depend on a Neon Console setting, so the "to check first" question above no longer applies. It doesn't ask for a recent login: typing DELETE is the confirmation.
- **If a team member deletes their account,** their row in `team_members` stays, because access is given by email. A super admin removes it on the Team screen.

## 4. Feedback board

### For people

- A **Feedback** page at `/feedback`, linked in the left sidebar on desktop and from Profile and Settings on phones.
- Guests see "Log in to see and send feedback".
- **One shared board.** Everyone who is logged in sees every report, in four columns:

  | New | In progress | Deployed | Closed |
  |---|---|---|---|

- **Closed** is for reports we won't act on, such as an idea we won't build or a bug we can't reproduce. Closing asks the team for a short reason, which everyone sees.
- **Names aren't shown to other people.** Your own reports say "You". Everyone else's say "A DropSpot user". The board is shared, so names would show who is complaining.
- **Adding a report:** **New report** opens a form (a URL modal, as every modal does) with:
  - **Title**, required, up to 100 characters
  - **Type**: Bug, Task, Update or Idea
  - **Description**, required, up to 2,000 characters
  - **Anything else**, optional, up to 1,000 characters
  - A warning above **Create**: "Everyone on DropSpot can see this. Don't include personal details."
- New reports always go in **New**. People can't move cards.
- **Each card shows** its type, title, the start of the description, when it was added and the latest note from the team. Tapping a card opens its details.
- **On phones,** one column at a time, with tabs (`TabView`). **On desktop,** the four columns side by side.
- **Limit:** 10 reports a day per person.
- **The team also records**, without showing it on the board: the page the person was on and their browser, to help reproduce bugs. The privacy page says so.

### For the team

- A **Feedback** page in the admin at `/admin/feedback`, for **editors and super admins**. Contributors don't see it.
- The same four columns, but each card also shows **who sent it** (name and email), the page and the browser.
- **Moving a card:** each card has a **Move to** menu, not drag and drop. Drag and drop needs a new package, and it's hard to use on phones and with a keyboard.
- **Each move asks for a note**, optional except for Closed, such as "Fixed in today's release". The note shows on the card for everyone and goes in the email.
- **Hide:** the team can hide a report with personal details or spam. It disappears from the public board but stays in the admin.
- Every move is saved with who made it and when, in `feedback_changes`, like `place_changes`.

### Emails

| When | To | Can they turn it off? |
|---|---|---|
| Someone sends a report | Every editor and super admin, one email each | No, it's part of their role |
| A report moves | The person who sent it, with the new column and the note | Yes, with "Updates on my feedback" in Settings |

Both are sent with `after()`, as place emails are. Both are added to `/admin/emails`.

**Done when:** a logged-in person sends a report that appears in New for everyone. An editor moves it to In progress with a note. The reporter sees the note and gets the email. A hidden report disappears from the public board.

### Step 3 as built

Changes from the plan above, and why:

- **Tabs on every screen size for people.** The app's side panel is 320 px wide on desktop, too narrow for four columns. The team's board in the admin is full width, so it shows the four columns side by side.
- **Cards expand in place** ("Show more") instead of opening a details screen. It shows the full description and "Anything else" without another page.
- **The team moves a report on its own page,** `/admin/feedback/<id>`, with a **Move to** list and a note, like suggestions. Board cards open it. The page also shows who sent it, their browser, and every move and hide with who made it.
- **No "page they were on".** The form is on the Feedback page, so it would always say `/feedback`. The browser is read from the request on the server.
- **Moving without a note clears the old note,** because a note belongs to its move.
- **Links:** the sidebar's Feedback icon shows only when logged in. On phones it's in Settings ("Open the Feedback board"), not on Profile.
- **Reports are linked to the login, not the profile,** by hand in migration `0009_add_feedback.sql`. "Clear my data" deletes the profile, so this keeps reports, and deleting the account still removes them.

Files: `lib/feedback-rules.ts`, `lib/server/feedback.ts`, `lib/server/admin-feedback.ts`, `lib/server/feedback-emails.tsx`, `app/api/feedback/route.ts`, `app/(app)/feedback/`, `components/feedback/`, `app/admin/feedback/`, `components/admin/admin-feedback-board.tsx`, `move-feedback-form.tsx`, `hide-feedback-button.tsx`, and the two emails. Settings has the "Updates on my feedback" switch, and "Download my data" includes your reports.

## 5. Terms page

- A new page at `/terms`, linked from Settings, the privacy page and the login page.
- Short and plain, like the privacy page. **Draft sections**:
  - What DropSpot is, and that it's free
  - Your account, and keeping it to yourself
  - What you send us (own places, suggestions, feedback):
    - you're allowed to share it
    - you won't post anything illegal, hateful or personal about others
    - feedback is visible to everyone logged in
  - Suggestions: we may add a place, change its details or decline it. Once added, it's DropSpot's place.
  - Places and distances may be out of date. Check before you go. Distances are straight lines.
  - We may remove content or accounts that break these rules
  - Changes to these terms, and how to contact us
- **The wording is yours to approve** before it goes live. I'll write it in plain language, but it isn't legal advice. Have someone qualified read it if you can.

**Done when:** the page is live, linked from those three places, and you've approved the wording.

### Step 4 as built

- `app/terms/page.tsx`, with every section in the draft above. It and the privacy page now share `components/shared/legal-page.tsx`, and the contact email moved to `data/contact.ts`.
- Linked from Settings (next to the privacy policy), the privacy page's opening paragraph, and the login page ("By continuing, you agree to our terms and privacy policy").
- **Choices in the wording for you to check:**
  - People must be 18, or use DropSpot with a parent's or guardian's permission.
  - If DropSpot stops, logged-in users are told first.
  - What people send stays theirs, and they let us use suggestions and feedback.
  - The terms follow the laws of India. No city for courts is named.

## 6. Database changes

| Change | Feature |
|---|---|
| `profiles`: `email_suggestion_updates`, `email_feedback_updates` (true by default) | 2 |
| New table `feedback`: id, user, type, title, description, extra, status, latest note, page, browser, hidden, created, updated | 3 |
| New table `feedback_changes`: report, team member, from, to, note, when | 3 |

- `feedback.user_id` hangs off `profiles`, so deleting an account deletes its reports.
- "Clear my data" doesn't delete reports. It clears your map, and reports aren't part of it. Settings says this.
- Each change gets its own migration. As before, migrations run on production before the deploy that needs them.

## 7. Files

### Reused

| Piece | Already have |
|---|---|
| Modals | `ResponsiveModal`, `useUrlModal` |
| Tabs on phones | `TabView` |
| Theme, Clear my data, Log out | `theme-picker.tsx`, `clear-data-modal.tsx`, `log-out-button.tsx` (moved, not rewritten) |
| Admin checks and tables | `requireAdmin`, `canPublish`, `AdminTableFrame` |
| Emails | `sendEmail`, `EmailLayout`, `place-emails.tsx` pattern, `email-previews.tsx` |
| Cards, badges, menus, forms | shadcn `Card`, `Badge`, `Field`, `Input`, `Textarea`, `Select`, `Switch`, `Empty` |

### New (main files)

| File | Its one job |
|---|---|
| `app/api/admin-access/route.ts`, `hooks/use-is-team-member.ts` | Whether to show the Admin link |
| `app/(app)/settings/page.tsx` and `loading.tsx` | The Settings page |
| `components/settings/` | One file per section: emails, your data, delete account |
| `lib/server/email-settings.ts` | Reading and saving the email switches |
| `lib/server/delete-account.ts`, `app/api/account/export/route.ts` | Deleting and downloading |
| `app/(app)/feedback/page.tsx` and `loading.tsx` | The public board |
| `components/feedback/` | Board, column, card, new-report form, card details |
| `lib/server/feedback.ts` | Sending and reading reports, with the limit |
| `lib/server/admin-feedback.ts` | Moving and hiding, for the team |
| `app/admin/feedback/page.tsx` | The team's board |
| `components/emails/new-feedback-email.tsx`, `feedback-update-email.tsx` | The two emails |
| `app/terms/page.tsx` | The terms |

To install from shadcn when needed: `dropdown-menu` for **Move to**. It's checked first, and only added if `Select` doesn't fit.

## 8. Privacy page changes

| Feature | Change |
|---|---|
| 2 | Email settings are kept in the account. You can download your data. Delete your account in Settings, instead of emailing us. |
| 3 | Feedback is visible to everyone logged in, without your name. The team sees your name, email, the page and your browser. Feedback is deleted with your account. |
| 4 | Link to the terms. |

## 9. Decisions (agreed 19 December 2026)

| Question | Agreed |
|---|---|
| Can everyone see all feedback? | **Yes**, everyone logged in, without names. "You" on your own |
| Add a Closed column? | **Yes**, with a reason everyone sees |
| Who manages feedback? | **Editors and super admins** |
| Terms page? | **Yes.** You approve the wording |
| Drag and drop on the board? | **No**, a Move to menu instead |
| Screenshots in feedback? | **Not now.** They need file storage |
| Can guests send feedback? | **No.** Login needed, as you asked |

## 10. Build order

| Step | Build | Done when |
|---|---|---|
| 1 | Admin link | Section 2 |
| 2 | Settings, with email switches, download and delete | Section 3 |
| 3 | Feedback board, for people and the team, with both emails | Section 4 |
| 4 | Terms page | Section 5 |

After each step: typecheck, lint and build pass; it's tested on phone and desktop, in light and dark mode; the guide and privacy page are updated; and the plan marks it built. Then the next step starts.
