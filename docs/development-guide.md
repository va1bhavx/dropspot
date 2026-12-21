# DropSpot development guide

How code is written in this project. It applies to every developer and every AI tool.

**The goal:** a developer who has never seen this project can open any file, understand it and change it safely, without AI help.

What we're building is in [user-flow.md](user-flow.md). Backend plans are in [technical-guide.md](technical-guide.md). The plan for the admin area and more cities is in [admin-and-cities-plan.md](admin-and-cities-plan.md). The plan for showing distances from home or from where someone is, is in [distance-plan.md](distance-plan.md). The plan for adding a spot from a screenshot or a pin is in [add-spot-plan.md](add-spot-plan.md). The plan for the admin link, settings, feedback board and terms is in [settings-feedback-plan.md](settings-feedback-plan.md). The plan for creative daily notifications is in [nudges-plan.md](nudges-plan.md). The plan for reviews is in [reviews-plan.md](reviews-plan.md).

## The main rules

1. **Reuse before you build.** Look for an existing component, hook or helper first.
2. **shadcn first.** If we need a new UI piece, check shadcn before writing our own.
3. **One file, one job.** Don't put a whole feature in one file.
4. **Shared things are dynamic. Feature things are simple.** Not every component needs to be reusable.
5. **Clear beats clever.** Write the version that is easiest to read.
6. **Build only what was asked.** No extra options, features or packages "for later".

## Stack

| Part | What we use |
|---|---|
| Framework | Next.js App Router, React, TypeScript |
| UI | shadcn (`base-mira` style), built on **Base UI, not Radix** |
| Styling | Tailwind CSS v4, theme colours in `app/globals.css` |
| Icons | Hugeicons |
| Map | MapLibre |
| Login | Neon Auth: Google or an email code |
| Database | Neon Postgres, with Drizzle |
| Packages | pnpm only |

This Next.js version may differ from what you remember. Read the matching guide in `node_modules/next/dist/docs/` before using a Next.js feature.

## Where files go

| Folder | What belongs there | Example |
|---|---|---|
| `app/` | Routes and layouts. Keep pages thin: they put components together. | `app/(app)/explore/page.tsx` |
| `components/ui/` | Components installed from shadcn | `dialog.tsx` |
| `components/shared/` | Our own components used by more than one feature | `responsive-modal.tsx` |
| `components/layout/` | The app frame: sidebar, dock, panels, map | `mobile-dock.tsx` |
| `components/places/` | Place list, details and save buttons, used by Explore, Collections and the map | `place-list.tsx` |
| `components/admin/` | The admin area's screens | `place-form.tsx` |
| `components/emails/` | Emails, written with React Email | `team-invite-email.tsx` |
| `components/<feature>/` | Components for one feature | `components/add-spot/` |
| `hooks/` | Reusable React hooks | `use-url-modal.ts` |
| `lib/` | Plain functions with no React | `distance.ts` |
| `lib/server/` | Backend logic. Routes should only call it. | `auth.ts` |
| `data/` | Fixed lists, such as vibes and page wording | `left-nav-links.ts` |

Create a folder only when you have a file to put in it.

## Adding a UI component

Follow these steps in order, and stop at the first one that works:

1. **Look in `components/shared/` and `components/ui/`.** If it exists, use it.
2. **Look in shadcn.** Search the [component list](https://ui.shadcn.com/docs/components), or run:

   ```bash
   pnpm dlx shadcn@latest view <name>
   ```

3. **Install it** if shadcn has it:

   ```bash
   pnpm dlx shadcn@latest add <name>
   ```

   Don't use `--overwrite` without checking what it would replace.

4. **Build on top of it.** Our component wraps the shadcn one, as `ResponsiveModal` wraps `Dialog` and `Drawer`.
5. **Write your own** only if shadcn has nothing suitable. Use Base UI or plain HTML elements before adding a new package.

**Files in `components/ui/`:** avoid editing them. Pass `className` or wrap them instead. If an edit can't be avoided, keep it small and add a comment saying why.

## Dynamic or simple?

A dynamic component gets its content through props, so different pages can use it.

| Situation | What to do |
|---|---|
| Used by two or more features | Make it dynamic, in `components/shared/` |
| Clearly a general pattern, such as a modal, tabs or a file picker | Make it dynamic, in `components/shared/` |
| Used in one place | Keep it simple, in its feature folder |
| Looks similar to another, but does a different job | Keep them separate |

Start simple, and move a component to `shared/` when a second feature needs it.

**A good dynamic component**

- takes data and callbacks through props, and knows nothing about the feature using it
- has only the props that are needed now
- uses `children` for flexible content
- uses a list when it repeats the same thing

```tsx
// Good: works for any feature
<TabView
  label="How to add a spot"
  tabs={tabs}
  value={activeTab}
  onValueChange={setActiveTab}
/>

// Bad: a shared component that knows about one feature
<TabView showAddSpotTabs isInstagramEnabled />
```

If a component collects many `showX` or `isY` props, split it.

## Splitting files

Split a file when:

- it does more than one job
- a part of it has its own state
- you have to scroll around to follow it
- it passes about 200 lines (a reason to look, not a strict limit)

Don't split so far that a reader must open five files to understand one button.

**The add-spot feature is our example to follow:**

| File | Its one job |
|---|---|
| `components/add-spot/add-spot-modal.tsx` | Joins the tabs and says what happened |
| `components/add-spot/find-on-map-form.tsx` | The Find on map steps and their state |
| `components/add-spot/pin-step.tsx` | The map and "Use my location" |
| `components/add-spot/search-results.tsx` | The search results |
| `components/add-spot/new-spot-form.tsx` | Naming the spot |
| `components/add-spot/drop-screenshot-form.tsx` | The screenshot form. Not shown yet: its tab says "Coming soon" |
| `components/shared/responsive-modal.tsx` | Dialog or bottom sheet |
| `components/shared/tab-view.tsx` | Tabs from a list |
| `components/shared/pin-picker-map.tsx` | A map with a pin to drag |
| `hooks/use-url-modal.ts` | Modal state in the URL |
| `hooks/use-map-search.ts` | Searching after a pause in typing |

## Long lists

Never show a long list all at once. It starts with 10 items, set by `PAGE_SIZE` in `lib/pagination.ts`.

- **Admin tables** have pages. Read the page and size from the URL with `readPageRequest()`, let the query in `lib/server/` return `{ rows, total, page }`, and put `TablePagination` under the table. `listSuggestions()` is the example to follow. Always finish `orderBy` with the id, or a row can show up on two pages.
- **Lists in the app, and the feedback boards,** load more while scrolling, with `InfiniteList`. Give it a new `key` when a filter changes, so it starts at 10 again.

`InfiniteList` limits what is drawn, not what is downloaded. The app already has every place, because the map needs them all for its pins.

## Modals and sheets

Every modal or sheet must:

- use `ResponsiveModal`, which shows a dialog on big screens and a bottom sheet on phones
- keep its open state in the URL, so a refresh doesn't close it
- render in a portal, which shadcn's `Dialog` and `Drawer` already do

**To add one:**

1. Add its name to `ModalId` in `hooks/use-url-modal.ts`.
2. Build it in its feature folder:

   ```tsx
   "use client"

   import ResponsiveModal from "@/components/shared/responsive-modal"
   import { useUrlModal } from "@/hooks/use-url-modal"

   export default function NewListModal() {
     const { isOpen, close } = useUrlModal("new-list")

     return (
       <ResponsiveModal open={isOpen} onClose={close} title="New list">
         <NewListForm />
       </ResponsiveModal>
     )
   }
   ```

3. Place it in `app/(app)/layout.tsx`, inside `<Suspense>`. A modal that only one page opens goes on that page instead, as `close-place-modal.tsx` and `new-feedback-modal.tsx` do.
4. Open it from any button with `openUrlModal("new-list")`.

Filters, the open place and the open list are kept in the URL too, through `use-explore.ts`, `use-selected-place.ts` and `use-collections.ts` in `hooks/`. They all change the URL with the helpers in `lib/url-state.ts`.

Never put private information in the URL.

## Search and sharing

- All titles, descriptions and banner texts are in `data/page-seo.ts`. `lib/seo.ts` turns them into metadata.
- To add a page, describe it in `data/page-seo.ts`, then add this to its `page.tsx`:

  ```tsx
  export const metadata = getPageMetadata("explore")
  ```

  Its banner, and its place in the sitemap, follow from that. Set `isPrivate` for pages that show someone's own data.

- Every place has its own page at `/place/<id>`, with its own banner. Share that link, not the address bar's.
- Banners are components in `components/banners/`. See one at `/banners/explore` or `/banners/places/cafe-niloufer`. They become images when the site is built.

## Sharing a place

- `SharePlaceButton` opens the phone's own share menu on phones, and `SharePlaceModal` on bigger screens.
- The message, the invite to DropSpot and the link all come from `getPlaceShare()` in `lib/place-share.ts`, so every app gets the same words. Keep the message short: X allows 280 characters.
- The apps in the window are listed in `data/share-apps.ts`. Each one is a plain link that opens the app's own post screen, so no app's code or tracking runs on our site. To add an app, add it there.
- Instagram has no such link, so it's only in the phone's own menu.

## Places

- Places live in the database, in the `cities`, `areas` and `places` tables. Only published places are shown.
- On the server, read them with `getPublishedPlaces()` from `lib/server/places.ts`.
- In the browser, read them with `usePlaces()`. The app layout passes them in through `PlacesProvider`.
- Never delete a place or change its id, because people's spots and lists keep it. Mark it closed instead.
- Pages read places when the site is built. A place published later gets its page and banner on its first visit. Publishing or editing a place in the admin refreshes the public pages with `refreshPublicPages()`, so no deploy is needed.

## Reviews

- Reviews are in `reviews`, one per person for each place. `PlaceReviews` shows them at the bottom of `PlaceDetails`, so they appear in Explore and on the place's own page. A person's own places have none.
- They load in the browser with `usePlaceReviews()`, because place pages are built ahead of time.
- `getPlaceReviews()` in `lib/server/reviews.ts` decides what everyone sees: a first name (if they chose to show it) and one of our pictures. Never send an email, last name, Google photo or account id to the browser.
- The choices, limits and the check for links and phone numbers are in `lib/review-rules.ts`, used by the form and the server.
- The score shows after `MIN_REVIEWS_FOR_SCORE` reviews. The team's own reviews are marked and don't count.
- A favourite someone types is kept in `own_pick` and shows only on their own review. The team sees totals with `getOwnPicks()`, and `addToMustTry()` puts one on the place. `mergePicks()` then counts it as that dish everywhere.
- Never add made-up reviews, never call one "verified", and never hide one for being negative.
- "Clear my data" keeps reviews. Deleting the account deletes them.

## Admin area

- The admin lives at `/admin`. Search engines are told to skip it. The app links to it only for the team: `useIsTeamMember()` asks `/api/admin-access`, which answers only yes or no, so the super admin list never reaches the browser. The link is only a shortcut: admin pages check access themselves.
- **Super admins** are set by the `SUPER_ADMIN_EMAILS` environment variable (emails separated by commas). Never write an email in the code, because the repo is public.
- Super admins invite **editors** (add, edit and publish anything) and **contributors** (add drafts and edit their drafts) on the Team screen. The rules are in `lib/admin-roles.ts`.
- Only someone whose email is verified gets in, because access is given by email.
- Every function in `lib/server/admin-places.ts` and `lib/server/team.ts` starts with `requireAdmin()`. Hiding a button isn't enough: check again on the server.
- Throw `AdminError` for messages the person may see. Any other error shows a general message.
- Admin tables go inside `AdminTableFrame`, so they all look the same. Under each one goes `TablePagination`.
- Every change to a place is saved in `place_changes`, and every team change in `team_changes`, with who made it. History shows both; only super admins see team changes. Edits can be undone from History.
- **Suggestions** from people are in `place_suggestions`, read and changed through `lib/server/admin-suggestions.ts` by editors and super admins. A draft made from one is linked by `createPlace(input, suggestionId)`. Publishing it calls `completeSuggestions()`, which turns the person's own spot into the place and emails them. Never show the team who suggested a place.
- **Feedback** from people is in `feedback`, shown to everyone logged in at `/feedback` without names, through `lib/server/feedback.ts`. Editors and super admins move and hide reports through `lib/server/admin-feedback.ts`; every move and hide is saved in `feedback_changes`. Never show the public board who sent a report.
- **Reviews** are looked after at `/admin/reviews` by editors and super admins, through `lib/server/admin-reviews.ts` (see Reviews).
- "Mark as checked" sets a published place's `lastCheckedAt`, which people see as "Checked by DropSpot on…". Use it only after really checking.
- Admin forms use `onSubmit`, not a form `action`, because React empties a form after an action and the person would lose what they typed.
- A new place has no position until someone sets it: by search, by dragging the pin, by typing or pasting latitude and longitude (`CoordinateFields`), or with "I'm here now". The server refuses a pin more than 100 km from the city, because the numbers were probably swapped.
- **Famous places nearby** are names the team types with `TagInput`, kept in `nearby_places` as typed. Show them with `toTitleCase()`. Explore's search looks through them too.
- Every required field in the place form has a `RequiredMark`. The rules are in `checkPlaceForm()` in `lib/place-input.ts`, used in the browser and again on the server, so add or remove the star when a rule changes.
- `maps_link` is only for places Google Maps doesn't find by name. With it set, our link opens it, and Directions go to the exact pin.
- Finding a position uses OpenStreetMap's free search in `lib/server/location-search.ts`. Its rules: search only on a button press, at most one search a second, and name the app. See [the Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/). Set `LOCATION_SEARCH_DISABLED=true` to turn it off; dragging the pin still works.

## Emails

- Emails are React components in `components/emails/`, built with React Email. Every email uses `EmailLayout` and at most one `EmailButton`.
- Email apps don't understand our theme, so use the hex colours and text styles in `email-theme.ts`, written inline. No Tailwind classes or CSS variables.
- Each email file exports a function for its subject next to the component.
- Add every email to `email-previews.tsx` with sample details. Super admins can see them all at `/admin/emails`.
- Images must use full `https://dropspot.space/...` addresses, because the email is read outside the site.
- Emails come from `EMAIL_FROM` in `lib/emails.ts`. Nobody reads replies, so never ask people to reply.
- Send with `sendEmail()` from `lib/server/email.ts`. It needs `RESEND_API_KEY`. It never throws: it returns whether the email was sent, so the change that caused it is always kept.
- When the person doing something should know whether an email went out, return that and say it (see `show-team-result.ts`). Otherwise send it in `after()` from `next/server`, so it doesn't slow the change down, as `lib/server/place-emails.tsx` does.
- Send one email per person, so nobody sees the others' addresses.
- Emails people can turn off have a column on `profiles`, changed in Settings through `lib/server/email-settings.ts`. Check it before sending, as `emailSuggestersAboutPublish()` does. Emails the team gets because of their role aren't switches.
- Login codes are sent by Neon Auth, through Resend's SMTP set up in the Neon Console. Their wording comes from Neon, not from `components/emails/`.

## Visitor counts and error alerts

- `VisitorCounts` in the root layout counts page views with Vercel Web Analytics, without cookies. A place opened in Explore counts as a view of its own page. Nothing after the "?" is sent, the admin isn't counted, and neither are places people add themselves. Keep it that way: the privacy page promises it.
- The free plan counts 50,000 views a month and keeps them for a month. Custom events need a paid plan, so don't add `track()` calls.
- Errors are emailed to super admins by `alertAboutError()` in `lib/server/error-alerts.tsx`, only on the live site (`VERCEL_ENV` is `production`). Server errors arrive through `instrumentation.ts`. Error screens call `useReportCrash(error)`, so add it to any new one.
- An error our code catches isn't reported. Let unexpected errors throw, or call `alertAboutError()`.
- Each error is emailed at most once a day, and at most `ALERTS_PER_DAY` a day in all, because login codes share Resend's allowance. The rest are in Vercel's logs.
- `cleanErrorText()` hides email addresses, database values and anything after a "?" before an alert is sent.
- Alerts can't tell you when the whole site is down, because then nothing is running to send them.

## Notifications

- Notifications are web push: they arrive when DropSpot is closed. On iPhones they work only after adding DropSpot to the Home Screen.
- `app/manifest.ts` makes DropSpot installable, and `public/sw.js` shows notifications and opens the right page. `sw.js` is plain JavaScript that the browser runs on its own, so it can't import anything. It keeps no copies of pages.
- In the browser, use only `lib/notifications.ts` to turn them on or off, and `useNotifications()` to read them. Ask permission only after someone taps a button: a "no" can't be asked again.
- Each device has its own choices, in `push_devices`. Guests have devices too. `NotificationSync` updates who is logged in on the device, so logging out stops personal notifications there.
- On the server, add a notification as a function in `lib/server/push-notifications.ts`, check the right `wants…` column, and call it in `after()`, next to the matching email. `sendPush()` never throws, and removes devices that are gone. It sends at high urgency, so every push must show a notification: Google slows down senders whose pushes show nothing.
- Anything sent to everyone goes through `notifyEveryone()`, which keeps a record for `/admin/notifications`. New places are announced at most once a day. Don't add more automatic ones lightly: too many make people turn them all off.
- **Nudges** are the funny food ideas sent on Wednesday, Friday, Saturday and Sunday. The lines are in `data/nudges.ts`, with their rules at the top. Vercel's timer in `vercel.json` calls `/api/cron/nudge`, and `sendTodaysNudge()` in `lib/server/nudges.ts` picks the line. `lib/nudge-schedule.ts` has the same days and hours as `vercel.json`, so change both together.
- Nudges need `CRON_SECRET` (secret, letters and numbers only). Without it, none go out. The timer runs only in production. Super admins can pause them at `/admin/notifications`.
- To add a kind people can turn off: add it to `NotificationChoices`, to `push_devices`, to `push-devices.ts` and to the switches in `notification-settings.tsx`.
- They need `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (public by design) and `VAPID_PRIVATE_KEY` (secret). Make a pair with `pnpm exec web-push generate-vapid-keys`, with a different pair for production. Never change production's pair: everyone would have to turn notifications on again.

## Distances

- Distances are straight lines, worked out in the browser with `getDistanceKm()` and shown with `formatDistance()` from `lib/distance.ts`. Always say "in a straight line" where there's room. For the real route, link to Google Maps with `getDirectionsUrl()`.
- Someone's current location lives only in memory, in `lib/current-location.ts`. Never store it or send it to our server. The one exception is "I'm here now" in the admin's place form, where a team member chooses to make it the place's pin. Read it with `useCurrentLocation()`, and a place's distance with `useDistanceTo(place)`.
- A home is kept like saved spots: in the browser, and in the account when logged in. Change it only with `setHome()` and `removeHome()` from `lib/home-location.ts`, which round it to about 100 m. Read it with `useHomeLocation()`.
- Whether distances are measured from home or from here is chosen with `DistanceFromSwitch`. Screens read the result with `useDistanceFrom()` or `useDistanceTo(place)`, never by checking home and location themselves.
- Ask for the location only with `requestCurrentLocation()` or `measureFromHere()`, after someone taps a button. Never when a page opens.
- A map with a draggable pin is `PinPickerMap` in `components/shared/`. The admin and the home picker both use it.
- When the location can't be used, show the message from `data/location-problems.ts`. Every message says what to do next.
- No paid map, routing or location service. See [distance-plan.md](distance-plan.md).

## Map search

- Add a spot searches places and areas with `/api/map-search`, which calls `searchMap()` in `lib/server/map-search.ts`. It asks Geoapify first, then LocationIQ when Geoapify's free allowance is used up. Both are free plans.
- Their keys are `GEOAPIFY_API_KEY` and `LOCATIONIQ_API_KEY`, on the server only. Without either, search says it isn't set up, and the pin still works.
- Search only after 3 letters and a pause in typing, with `useMapSearch()`. Each answer shows its service's credit, which their free plans need.
- The route allows 30 searches a minute per IP address, counted in memory with `isRateLimited()`. Never store or log the address.
- The admin's position search is separate, and uses Nominatim (see Admin area).

## Saved spots and lists

- Read them with `useSavedSpots()`, and change them only with the functions in `lib/saved-spots.ts`.
- A guest's spots live only in the browser. When someone logs in, `lib/account-sync.ts` adds them to the account, and from then on every change is also sent to the server.
- To add a new kind of change:
  1. Describe it in `lib/server/account-changes.ts`, which refuses anything else.
  2. Handle it in `lib/server/account-data.ts`.
  3. Change the browser's copy, then call `saveToAccount()`, as `lib/saved-spots.ts` does.
- To keep anything else in the browser, use `createBrowserStore` from `lib/browser-store.ts`. If it belongs to the user, add it to `lib/local-data.ts`, so logging out, "Clear my data" and "Download my data" include it too.
- Wait for `useIsHydrated()` before showing browser data on a page that doesn't read the URL. Otherwise it flashes as empty first.
- A saved spot is always "Want to go" or "Visited". Lists contain only saved spots.
- **Places people add themselves** (Add a spot) have ids starting with `mine-`. They live in `my_places`, and in the browser like saved spots. Each one belongs to the spot with the same id, so removing the spot removes the place. Add them only with `addMyPlace()` from `lib/my-places.ts`, and suggest them only with `suggestMyPlace()`, which needs a login.
- Only their owner sees them, and never in Explore. Where saved spots are shown, read places with `useAllPlaces()`, which adds them to ours. Explore and the admin use `usePlaces()`.
- An own place has `isOwn` set, an empty `mustTry`, `vibes`, `bestTime` and `tip`, and no public page. Hide what's empty, and don't offer Share.
- `hooks/use-map-places.ts` decides which pins the map shows on each page.
- `getPinSizes()` in `lib/pin-sizes.ts` decides how much each pin shows: its name, only its emoji, or a dot, so pins don't cover each other. Its sizes match `PlacePin`, so change both together.

## Profile

- A person's name and picture are in Neon Auth's own user table. Change them only with `authClient.updateUser()`, as `edit-profile-form.tsx` does. Everything else about them is in `profiles`.
- Pictures are ours, listed in `data/avatars.ts`, with the files in `public/avatars/`. There are no uploads. Never rename or delete one, because people's accounts point to it.
- `getProfileProgress()` in `lib/profile-steps.ts` works out how complete a profile is. Add a step only for something that makes DropSpot better for the person. Everything is optional, so never block or remind anyone.

## Login

- In the browser, `authClient.useSession()` from `lib/auth-client.ts` says who is logged in. It's only for choosing what to show.
- On the server, `auth.getSession()` from `lib/server/auth.ts` says who is asking. Check it in every route that reads or changes someone's data.
- Wrap login requests in `didAuthSucceed()`, because Neon Auth throws when one fails.
- To send someone to log in and bring them back, link to `getLoginPath(page)` from `lib/login-path.ts`. After login they return to that page, or to `/profile` by default. `getNextPath()` only allows DropSpot's own pages, so a login link can never send people to another website.
- People can use DropSpot without logging in, so every page must work for guests.
- Keys live in `.env.local`. Get them with `neon link`, then add your own `NEON_AUTH_COOKIE_SECRET` (32 characters or more).
- Keep `@neondatabase/auth` at an exact version while it's in beta, and test login after updating it.

## Database

- The tables are in `lib/server/db/schema.ts`. Only files in `lib/server/` may use the database.
- Take the user's id from the session, never from the request, and use it in every query.
- A new table about a person must reference `profiles` with `onDelete: "cascade"`. If "Clear my data" should keep its rows, reference Neon Auth's user table instead, added by hand in the migration, as `feedback` does. "Delete my account" (`deleteAccount()` in `lib/server/delete-account.ts`) deletes the Neon Auth login, and relies on that to delete everything else. Add what the table keeps to `getAccountExport()` in `lib/server/account-export.ts`, so "Download my data" includes it.
- To change a table, edit the schema, then run `pnpm db:generate`. Read the new SQL file in `drizzle/` before you run `pnpm db:migrate`, because that changes the real database.
- Commit the `drizzle/` folder. Never edit a file in it that has already been run.

## Writing readable code

**Names**

- Files: `kebab-case.tsx`
- Components and types: `PascalCase`
- Functions and variables: `camelCase`
- Hooks start with `use`, true/false values with `is` or `has`, and callback props with `on`
- Use full words: `screenshot`, not `ss`

**TypeScript**

- Describe props with an `interface` named `<Component>Props`.
- Don't use `any`.
- Import with `@/`. Use `./` only for files in the same folder.

**Components**

- Use Server Components by default. Add `"use client"` only for state, effects, browser features or event handlers.
- Keep state in the lowest component that needs it.
- Don't use an effect for something you can calculate while rendering.
- Our components use `export default`. Keep the named exports in shadcn files.

**Comments**

- Explain **why**, not what. Most code needs none.
- Add a one-line description above shared components and hooks.

## Styling

- Use theme colours such as `bg-sidebar`, `text-muted-foreground` and `border-input`. Avoid fixed colours such as `bg-gray-100`.
- Check every screen in both light and dark mode.
- Write mobile styles first, then add `md:` for bigger screens. `md` (48rem) is where the layout changes.
- Join conditional classes with `cn` from `@/lib/utils`.
- Scrollbars are hidden everywhere by `app/globals.css`, but scrolling still works. Don't add scrollbar styles of your own.

## Every screen must handle

- **Phone and desktop**
- **Keyboard use:** real `<button>` and `<a>` elements, with visible focus
- **Screen readers:** a label on every input and on every icon-only button
- **Loading, empty and error states:** errors say what to do next. Every page in `app/(app)/` has a `loading.tsx` with a skeleton that matches its layout, so update both together. `app/(app)/error.tsx` catches a page that breaks, and `app/error.tsx` catches the frame. Some devices can't draw maps, so wrap anything that might fail on its own, like a map, in `ErrorFallback` from `components/shared/`.
- **Unfinished work:** never show fake success. Say it isn't connected yet, and leave a `TODO`.

## Safety

- Check user input in the browser for convenience, and **again on the server** for safety.
- Never put user or AI text into `innerHTML`. Map pins and cards are React components placed with `MapMarker`, so keep them that way.
- When we store something new about people, or send it to another company, update `app/privacy/page.tsx` in the same change.
- When people can send or do something new, check `app/terms/page.tsx` still covers it. Both pages use `LegalPage` from `components/shared/legal-page.tsx`; change the "Last updated" date with the wording.
- Keep secrets in environment variables, and never in code or in a `NEXT_PUBLIC_` variable.

## Before you finish

Run:

```bash
pnpm typecheck
```

```bash
pnpm lint
```

```bash
pnpm build
```

Then check:

- [ ] I looked for an existing or shadcn component first
- [ ] Each file has one job
- [ ] Shared components know nothing about one feature
- [ ] It works on phone and desktop, in light and dark mode
- [ ] Refresh and Back behave correctly
- [ ] I added no unused code or packages
- [ ] A new developer could follow this without help

## Extra rules for AI tools

- Read this file and the code around your change before writing anything.
- Follow the patterns already here, even if you would normally do it differently.
- Change only what the task needs. Don't reformat or rewrite other code.
- Ask when a choice changes how the product works. Decide small details yourself.
- Say clearly what you tested, what you didn't and what isn't connected yet.
- Don't commit or push unless asked.
- If a change makes this guide wrong, update the guide too.
