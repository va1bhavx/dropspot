# DropSpot: v1 user flow

Draft for review, updated 16 December 2026. Backend details are in [technical-guide.md](technical-guide.md). Audience: everyday savers in Hyderabad.

**The promise:** save a place in about 10 seconds, and find it again when you're hungry nearby.

Each stage below has four parts: what the user does, what you build, why it matters to the business, and what to leave out.

## The whole journey

```mermaid
flowchart TD
    A[Shared list or home page] --> B[Explore the map, no login]
    B --> C[Save a spot from a list]
    B --> D[Drop something]
    D --> E{Place found?}
    E -- One match --> F[Confirm]
    E -- Several --> G[Pick the branch]
    E -- None --> H[Search by name or place the pin by hand]
    G --> F
    H --> F
    C --> I{Signed in?}
    F --> I
    I -- No --> J[Sign in, nothing is lost]
    I -- Yes --> K[Pin lands on My Map]
    J --> K
    K --> L[Add to a collection]
    K --> M[Near me, directions, visited]
    L --> N[Share the link]
    N --> A
```

The loop that grows DropSpot is the last arrow: a shared list brings in the next user.

## Stage 1: Explore without an account

**The user** opens `/explore` or a friend's list and sees a real map with 4-5 Hyderabad starter lists. They can tap pins, filter by vibe and get directions without signing in.

**You build**
- Pins that change with the route. Today `app/(app)/layout.tsx` gives every page the same `INITIAL_SPOTS`.
- A spot card: name, area, vibe, must-try, source link, Directions, Save.
- Vibe filters and a working search box.
- Map credits for CARTO and OpenStreetMap, which are currently turned off.

**Business point:** people see the value before you ask for anything. Measure the share of visitors who tap at least one pin.

**Leave out:** trending and personalised feeds. Reviews were left out here too, and were added in December 2026: see [reviews-plan.md](reviews-plan.md).

## Stage 2: Drop a place

**The user** taps one **+** button and gets one box: *"Paste a link, add a screenshot, or type a name."* DropSpot works out which one it is.

| The user gives | What happens | Uses AI? |
|---|---|---|
| Screenshot | AI reads the name, area and dish | Yes |
| Pasted caption | AI reads the text | Yes |
| YouTube link | Title and description first, then the video if needed | Usually |
| Instagram link | Link is kept, and the user types the place name with suggestions | No |
| A place name | Suggestions from your Hyderabad place data | No |

**You build**
- The + button on mobile. It currently exists only in the desktop sidebar and does nothing.
- Image shrinking in the browser before upload, so uploads are fast and cheap.
- One extraction step that returns name, area, category and dish. It never returns coordinates.
- A matching step that searches your own places table.
- Limits: one guest drop per device, a daily limit per user, and a total daily spending cap.
- Screenshots are read once and never saved. Use Gemini's paid tier for them, because Google's terms say free-tier content may be used to improve its products and may be read by reviewers.

**Business point:** this is the core promise. Measure the share of drops that end in a correct pin (target 80%) and the time from + to saved pin.

**Leave out:** several places from one post, bulk import, X links, Instagram DMs.

## Stage 3: Confirm the place

**The user** sees the result as a pin on the map with the name, area and must-try.
- **One match:** "Is this it?" and one tap to confirm.
- **Several branches:** pick from 2-3.
- **No match:** search by name, or place the pin by hand.
- **Not now:** it goes to "Needs a place" to finish later.

**You build**
- The four states above. Never end on an error with no next step.
- Duplicate check: if the place is already saved, add the new link to the existing pin.
- A record of what the AI guessed and what the user chose, so you can measure accuracy.

**Business point:** one wrong branch costs trust. Corrections also show you which places your data is missing.

**Leave out:** automatic pinning, until a few weeks of results show it is safe.

## Stage 4: Sign in, only when saving

**The user** taps Save and sees: *"Keep Concu on your map."* They sign in and land back on that pin, already saved. They do not start again.

**You build**
- Google sign-in plus an email code through Neon Auth.
- The email code is essential. Google blocks its sign-in inside embedded browsers, so people who open your link inside Instagram may be unable to use Google.
- A temporary draft kept for 24 hours and attached to the account after sign-in.
- Username chosen later, when they first share publicly.

**Business point:** people sign up to keep something they already made. Measure the share who finish sign-in after tapping Save.

**Leave out:** passwords, onboarding questions and profile setup.

## Stage 5: My Map

**The user** opens `/map` and sees only their own spots. They can tap **Near me**, filter by vibe, open the original post, get directions, mark a spot visited and add a private note.

**You build**
- A real personal map. On mobile, `/map` currently means "panel closed", so make opening and closing the panel a separate setting, not a page.
- Location permission requested only when they tap Near me.
- A useful empty state: "Drop your first spot" plus one starter list.

**Business point:** this is the reason to come back. Track directions opened and spots marked visited separately, because directions show only intent.

**Leave out:** offline maps, route planning and trip planning.

## Stage 6: Collections and sharing

**The user** adds a spot to a list such as "Date nights". After their third saved spot, DropSpot suggests making a first list. Each list has three settings:
- **Private:** only me (default)
- **Link only:** anyone with the link
- **Public:** also shown on my profile

A friend opens the link, sees the map without an account, and can tap **Save to my map** on one spot.

**You build**
- Create, rename, add, remove and set visibility.
- Public pages at `/@username/list`. In Next.js, use a dynamic folder such as `[handle]`, because folders starting with `@` have a special meaning.
- Link-only lists at a long random address, with search engines told not to index them.
- A preview image for WhatsApp showing the list name and number of spots.
- Notes and visited status left out on the server, not just hidden on screen.

**Business point:** this is your free marketing. Measure signups from shared links (target 15%).

**Leave out:** group editing, comments, likes and followers.

## Stage 7: Profile

**The user** sees their name, spots saved, spots visited, public lists and settings. Visitors see only the name, photo and public lists.

**You build**
- Username, photo, a "view as visitor" button, sign out and delete account.
- Account deletion that also removes their spots, lists and drops.

**Business point:** a profile makes a shared list feel like it came from a person. Later, it can become a creator's city guide.

**Leave out:** follower counts, badges and messaging.

## Good alternatives to reading Reels

In the order I would add them:

1. **Reel link + type the name.** The user pastes the link, types "conc" and picks "Concu, Jubilee Hills". No AI, no scraping, and the Reel stays attached. **Build this first.**
2. **Screenshot.** Best when the name is on screen. Build this in v1.
3. **Save from someone's list.** One tap, no typing. Build this in v1.
4. **"I'm here now".** The user is at a good place and saves it using their location. Easy to add after v1.
5. **Share from Android.** An installed web app can appear in Android's share menu and can accept images as well as links. Add after v1.
6. **iPhone Shortcut.** A shortcut could send a link or image to DropSpot from the share menu. It needs setup, so treat it as an experiment for keen users.
7. **Instagram DM.** The smoothest option if Meta sends enough detail. Test it later.

Options 1-3 are enough to launch, and none depends on Instagram's permission.

## What brings people back

| Moment | What the user gets | When to build |
|---|---|---|
| First drop | The pin lands on the map with a small animation | v1 |
| Third spot | "Start your first list?" | v1 |
| Out and hungry | Near me shows saved spots by distance | v1 |
| After directions | Next time they open the app: "Did you go to Concu?" | v1 |
| Once a week | Email about saved spots they haven't visited, if they opted in | v1 |
| Friend saves from your list | "Someone saved Concu from your list" | After v1 |

Avoid streaks, points and daily reminders. People don't choose a cafe every day, so weekly use is success for this product.

## Data you need

| Table | Holds |
|---|---|
| `profiles` | username, name, photo, area, vibes, email choice |
| `places` | name, area, coordinates, category, source, status |
| `drops` | input type, link, AI guess, user's choice, state |
| `spots` | user, place, must-try, vibe, private note, visited date |
| `spot_sources` | the Reels, Shorts or screenshots behind a spot |
| `collections` | owner, title, visibility, share address |
| `collection_spots` | which spots are in which list, and their order |
| `email_log` | which email went to whom, and when |

Keep `places` (shared facts) separate from `spots` (one person's saved copy). That makes duplicate checks, saving from lists and privacy much simpler.

## Build order

| Step | Build | Finished when |
|---|---|---|
| 0 | 50-Reel place-data test | You know whether Foursquare is good enough |
| 1 | Database, places table, real Explore pins | Starter lists load from the database |
| 2 | Sign-in, Save, My Map | A saved spot is still there after signing in again |
| 3 | Drop by name, with an optional Reel link | You can save any known cafe in 10 seconds |
| 4 | Screenshot and caption reading | 80% of test drops end in the correct pin |
| 5 | Collections, sharing, WhatsApp preview | A friend can open a list and save from it |
| 6 | Basic profile, Near me, visited, weekly email | Ready for 20 test users |
| 7 | YouTube links | Added after feedback from test users |

Step 3 comes before AI on purpose. It gives you a complete, usable product early and becomes the fallback whenever AI fails.

## Please check these decisions

1. Guests get one free drop before signing in.
2. Every pin is confirmed by the user in v1.
3. An Instagram link asks for the place name instead of trying to read the Reel.
4. Lists have three settings: private, link only and public.
5. Posts with several places wait until after v1.
6. YouTube comes after the first 20 test users.

## Still to verify

- Foursquare coverage in Hyderabad.
- Google and email-code login working in your Neon setup. Neon's docs say both are supported, but Google needs your own credentials in production.
- The current Gemini terms. I read search summaries of archived versions.
- Google sign-in behaviour inside Instagram, on a real phone.
