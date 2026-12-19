# DropSpot: add a spot (screenshot and pin plan)

Written on 19 December 2026. **The plan is agreed. Step 1, Find on map, and step 4, Suggest to DropSpot, are built** (see section 10). Step 2, Screenshot, waits for the Anthropic account.

It replaces the "Paste link" idea in today's Add a spot modal. How code is written is in [development-guide.md](development-guide.md). The earlier thinking is in [technical-guide.md](technical-guide.md) sections 4 to 7, and this plan follows its main rule:

> **AI suggests a name. The person confirms the pin. AI never decides the location.**

## 1. In short

The **+** button opens **Add a spot** with two tabs:

| Tab | What the person does | Costs us |
|---|---|---|
| **Find on map** | Types a name or area, picks a result or drags the pin, or taps "Use my location". Saves. | ₹0 |
| **Screenshot** | Drops a screenshot of a Reel or post. AI reads the place name, then the same map screen opens with it filled in. They check the pin and save. | About ₹0.03 to ₹1 per screenshot, depending on the AI model (section 6) |

Both tabs end on **one confirm screen**: the name, a pin on the map and **Save**. Every other field is optional.

**The Reel link becomes an optional field on that confirm screen** ("Link to the Reel or post"), not a tab of its own. Section 3 explains why.

## 2. Why the "Paste link" tab can't find the place

- **Instagram doesn't let apps read a Reel.** Its official route needs a Meta app review, and it doesn't return the place anyway. Reading the page another way breaks Instagram's terms, and they block it quickly.
- **YouTube and X can be read**, through their official services, but very few Hyderabad food posts come from there.
- **So a pasted link alone can never become a pin.** The person would still have to search, so a Link tab only adds a step.

**What we do instead:** the link is kept with the spot, so they can tap it later to watch the Reel again. On their phone, the quickest way to add a Reel is a screenshot of the frame that shows the name.

## 3. The flows

### Find on map (no AI)

1. **One search box** at the top: "Search a place or area".
   - DropSpot's own places show **as you type**, straight from the browser. Instant and free.
   - **Map results** (any cafe, street or area in Hyderabad) show when they press Enter or stop typing for a moment, after at least 3 letters (section 5).
2. **A map below**, with a pin. Picking a result flies the pin there. They can drag the pin or tap the map to fix it.
3. **"Use my location"** puts the pin where they're standing. Good for "I'm at a great place right now".
4. **If the place is already on DropSpot**, the result says "Already on DropSpot" and saving uses that place. No duplicate.
5. **Confirm screen:** name (filled in from the result, editable), pin, Want to go / Visited (Want to go is chosen), and an optional link and note. **Save**.

**Least friction:** someone can type "conc", tap "Concu, Jubilee Hills" and tap Save. That's 2 taps after typing, with no form to fill.

### Screenshot (AI)

1. They choose or drop **one** screenshot.
2. **The browser shrinks it** to about 1,400 px on the long side and under 1 MB before upload. Uploads are faster, and the AI reads fewer tokens, so it costs less.
3. Our server checks they're logged in and under the limits (section 7), then asks the AI for a fixed set of answers: place name, area, type, must-try dish, the words it saw, and how sure it is.
4. **The screenshot is never saved.** It goes to the AI once and is dropped.
5. **The Find on map screen opens with the name already searched.**
   - **One good match:** the pin is on it. They check it and save.
   - **Several matches:** they pick one.
   - **None:** the box shows what the AI read, and they search or drag the pin themselves.
6. While waiting, the screen says "Reading your screenshot…", then "Finding the place…".

**If the AI finds no place, or fails:** the person sees "We couldn't read a place name. Search for it instead." Their search box is ready. Never an error with no next step.

## 4. Where a dropped place lives

Today a saved spot can only point at one of DropSpot's published places. A dropped place is usually new.

**Recommended:** a new **`my_places`** table, for places that belong to one person.
- It holds the name, position, area (if we know it), the optional link and a note, owned by one person.
- Its id starts with `mine-`, so spots and lists work unchanged. `spots.place_id` is plain text, so it can hold either kind of id.
- **Only that person sees it,** on their map and in their lists. It never appears in Explore.
- **Guests** keep their dropped places in the browser, like their spots. When they log in, the places are added to the account, as spots are today.
- If they drop a place that's already on DropSpot, we save DropSpot's place instead (step 4 of Find on map).

**Suggest to DropSpot** (built, step 4): people can send an own place to the team to check. This grows the map for free. See "Step 4 as built" in section 10.

## 5. Searching for places: options and costs

DropSpot's own places are searched in the browser, for free, in every option. This only covers places that **aren't** on DropSpot yet.

| Option | Free allowance | Good for us? |
|---|---|---|
| **Geoapify** | 3,000 searches a day. Commercial use allowed, with "Powered by Geoapify" shown | ✅ **Used first.** Allows search as you type, with a free key |
| **LocationIQ** | 5,000 a day, with a link back to them | ✅ **Used when Geoapify's allowance is used up.** Same OpenStreetMap data. Together: up to 8,000 a day |
| OpenStreetMap Nominatim (what the admin uses) | About 1 search a second, shared by the whole site | ❌ Its rules forbid search as you type. Heavy public use could get the admin's search blocked too |
| Photon (komoot's public server) | "Reasonable" use, no promises | ❌ Can throttle or ban without warning |
| Google Places | Free monthly allowance, then paid | ❌ Its terms say results must be shown on a Google map and not stored. We use MapLibre and must store the pin |
| **Foursquare open places** (a free download, Apache 2.0 licence) | Unlimited: we load Hyderabad's places into our own database once | ⭐ **Best later.** ₹0 per search forever, and has cafe names. Needs a one-off import and a quality check first |

**Honest limitation:** OpenStreetMap, which Geoapify and LocationIQ use, knows Hyderabad's roads and areas well but **misses many small cafes**. That's why the pin and "Use my location" matter: search gets them to the right street, and the pin does the rest.

**To protect the free allowance:**
- Search only after 3 letters and a short pause, never on every key.
- Searches go through our server, so the key stays secret and we can rate-limit each person.
- **Geoapify first, then LocationIQ.** When Geoapify says its allowance is used up (status 429), the server skips it for 15 minutes and asks LocationIQ. Any other failure, such as a timeout, tries LocationIQ for that search only.
- If both are used up, the box says "Map search is busy right now. Drag the pin, or use your location." DropSpot's own places still show.
- Each answer names the service that gave it ("Powered by Geoapify" or "Search by LocationIQ.com", with "© OpenStreetMap contributors"), as their free plans ask.
- The same search is answered from Next.js's cache for a day, which costs nothing. Only successful answers are kept.

## 6. Reading screenshots: options and costs

A phone screenshot, shrunk as in section 3, is about 1,600 image tokens. With our instructions that's about **2,100 tokens in and 150 out** per screenshot. These are estimates. I'll measure the real numbers on test screenshots before launch. Prices use ₹90 to the dollar.

| AI model | Price per 1M tokens (in / out) | Per screenshot | 1,000 screenshots | The 100-a-day cap, all month (3,000) |
|---|---|---|---|---|
| **Claude Haiku 5.5** | $0.10 / $0.50 | **about ₹0.03** | **about ₹26** | about ₹78 |
| Gemini 3.1 Flash-Lite | $0.25 / $1.50 | about ₹0.07 | about ₹67 | about ₹200 |
| Claude Opus 5.5 (most capable) | $4 / $20 | about ₹1 | about ₹1,030 | about ₹3,100 |
| Free text reading in the browser (Tesseract) | free | ₹0 | ₹0 | ₹0 |

**Recommended:** **Claude Haiku 5.5** to start. It's the cheapest, it reads images, and Anthropic's commercial terms say API data isn't used to train its models, so people's screenshots stay private. Before launch, test it on 50 real Reel screenshots. **If fewer than 40 come out right, try Opus 5.5** on the ones it missed, and decide on cost from there. The choice of model is yours.

**Why not Gemini's free tier:** Google's terms say free-tier content may be used to improve its products and read by reviewers (see [technical-guide.md](technical-guide.md) section 7).

**Why not free browser text reading:** Reel text is stylised, on busy backgrounds and often in Hindi or Telugu as well. Text reading alone gets the words but not which of them is the place name. It's worth keeping as a later fallback, not as the main way.

**Setup on your side:** an Anthropic API account, a key in `.env.local` and Vercel as `ANTHROPIC_API_KEY` (server only), and a **monthly spending limit in the Anthropic Console**, as a second safety net after our own limits.

## 7. Limits, so a bill can't surprise us

| Who | Screenshots | Map searches |
|---|---|---|
| Guest | **Log in to read screenshots** (agreed) | 30 a minute per IP address |
| Logged-in person | 10 a day | 30 a minute per IP address |
| Everyone together | 100 a day | 8,000 a day (Geoapify, then LocationIQ) |

- **Map searches** are limited in the server's memory, for one minute. The IP address is never stored or logged. Together with waiting for a pause in typing, one person can't use up the allowance.
- **Screenshots (step 2):** a new table, `daily_usage`, will count each person's screenshots per day, keyed by their account id.
- When a limit is reached, the person sees what to do next ("You've read 10 screenshots today. Search by name instead."). Find on map always works.
- **Worst case per month, at every cap:** about ₹78 for AI (Haiku 5.5) and ₹0 for search.

## 8. How it's built

### Reused

| Piece | Already have |
|---|---|
| The modal and tabs | `ResponsiveModal`, `TabView`, `add-spot-modal.tsx` |
| Picking an image | `ImageDropzone`, `drop-screenshot-form.tsx` |
| The map with a draggable pin | `PinPickerMap` (shared since the distance work) |
| Use my location | `requestCurrentLocation()` and the problem messages in `data/location-problems.ts` |
| Want to go / Visited | `SpotStatusToggle` style and `lib/saved-spots.ts` |
| Saving for guests and accounts | `createBrowserStore`, `lib/account-sync.ts`, `account-changes.ts` |
| Messages | shadcn `Alert`, sonner toasts |

### New

| File | Its one job | shadcn |
|---|---|---|
Step 1 (built):

| File | Its one job | shadcn |
|---|---|---|
| `components/add-spot/find-on-map-form.tsx` | Search box, map and the steps: pin, then name it | `InputGroup`, `Button` |
| `components/add-spot/search-results.tsx` | DropSpot's places, then map results, over the map | `Item`, `Badge`, `Spinner` (installed) |
| `components/add-spot/pin-step.tsx` | The map, and "Use my location" | `Button`, `Alert` (through `LocationProblem`) |
| `components/add-spot/new-spot-form.tsx` | Name, status, optional link and note, Save | `Field`, `Input`, `Textarea` |
| `components/add-spot/status-picker.tsx` | Want to go or Visited | `ToggleGroup` |
| `components/add-spot/save-dropspot-place.tsx` | Saving a place that's already on DropSpot | `Item`, `Badge`, `ToggleGroup` |
| `hooks/use-map-search.ts` | Searches after a pause in typing | none |
| `hooks/use-my-places.ts`, `hooks/use-all-places.ts` | Someone's own places, and ours with theirs | none |
| `lib/my-places.ts`, `lib/my-place-rules.ts` | Adding own places, and the rules both sides check | none |
| `lib/map-search.ts` | What a search returns | none |
| `lib/server/map-search.ts`, `lib/server/map-search-services.ts` | Geoapify, then LocationIQ | none |
| `lib/server/rate-limit.ts` | Searches per minute, in memory | none |
| `app/api/map-search/route.ts` | The thin route | none |

Step 2 (to build):

| File | Its one job | shadcn |
|---|---|---|
| `components/add-spot/reading-screenshot.tsx` | "Reading your screenshot…" progress | `Skeleton` |
| `lib/shrink-image.ts` | Shrinks the screenshot in the browser | none |
| `lib/server/read-screenshot.ts` | Asks Claude for the fixed answers, checks them | none (`@anthropic-ai/sdk`) |
| `lib/server/daily-usage.ts` | Counts and checks the limits | none |
| `app/api/read-screenshot/route.ts` | The thin route | none |

**Removed:** `paste-link-form.tsx`, the Link tab and `lib/spot-link.ts`. The optional link takes any web link, since a blog or Maps link is useful too.

### Database

- `my_places` (migration `0006`): owner, id, name, lat, lng, area (optional), link (optional), note (optional), created at. It belongs to the spot with the same id, so **removing the spot deletes the place**, and "Clear my data" removes both. No separate remove change is needed.
- `daily_usage` (step 2): owner, day, screenshots.
- New account change: `add-my-place`, which saves the spot and the place together. `add-guest-data` gains guests' places.
- **Never stored:** the screenshot, and anyone's current location. Only the pin they chose to save.

### Privacy page (same change)

- Screenshots are sent to Anthropic to read the place name, once, and aren't kept by us.
- Map searches are sent to Geoapify or LocationIQ, as the words typed. No account details.
- The places people drop are kept in their browser and, when logged in, in their account.

## 9. Total cost

| Item | Monthly |
|---|---|
| Find on map (Geoapify free plan) | ₹0 |
| Screenshots with Claude Haiku 5.5, about 1,000 a month | about ₹26 |
| Screenshots at the 100-a-day cap all month | about ₹78 (the most it can cost) |
| Storage for dropped places (Neon) | ₹0 within the free 1 GB |
| **Total** | **₹0 to about ₹80 a month** |

Everything here fits the "under ₹1,000 a month" budget in [technical-guide.md](technical-guide.md), with plenty of room.

## 10. Build order

Each step is usable on its own.

| Step | Build | Done when | Days |
|---|---|---|---|
| 1 | **Find on map**: search (DropSpot places + Geoapify), map, Use my location, confirm screen, `my_places` for guests and accounts, dropped places on the map and in lists | Someone adds a new cafe with search + pin in under 20 seconds, on a phone | 2 to 3 |
| 2 | **Screenshot**: shrinking, Claude Haiku 5.5, limits, then opening Find on map filled in | 40 of 50 test screenshots end on the right place | 2 |
| 3 (later) | Foursquare open places import, to search more cafes for free | Typing "conku" finds Concu | 1 to 2 |
| 4 | **Suggest to DropSpot**: people send an own place to the team, editors turn it into a draft | An editor publishes a suggested place, and the person's spot becomes it | 1 (built) |

**For a launch in a few days, build steps 1 and 2.** Step 1 alone already gives people a complete way to add any place.

### Step 1 as built

- **The flow:** search or drag the pin, then **Next: name it**, then **Save spot**. A picked map result fills in the name. A DropSpot place opens "Already on DropSpot" and saves our place instead, with no copy.
- **Search results show over the map**, in two groups: "On DropSpot" (instant, from the browser) and "On the map". Escape or picking one closes them. This replaced the planned `Combobox`: the results need two groups, the credit line and room on a phone, which a dropdown under the box doesn't give.
- **Own places** show a 📍 and "Your spot", on the map, in Collections, in lists and in the details panel, with "Only you can see this spot", the note and "Open the post you saved it from". They have no Share button and never show in Explore. Directions use their exact pin.
- **Saving closes the modal** and shows "<name> is on your map", with **View**.
- **Without keys**, map search says it isn't set up, and the pin and "Use my location" still work.
- **Before deploying:** create free keys at geoapify.com and locationiq.com, add `GEOAPIFY_API_KEY` and `LOCATIONIQ_API_KEY` to `.env.local` and Vercel (server only, never `NEXT_PUBLIC_`), and run migration `0006` on production.

### Step 4 as built

- **Who:** only logged-in people can suggest, so spam stays low and we can email them. Guests see "Log in to suggest" on their own spot.
- **Where:** a "Suggest this place to DropSpot" switch when naming a new spot, and a "Suggest" box in an own spot's details. 5 suggestions a day per person, one per spot.
- **What's sent:** the name, pin, area and link, copied into `place_suggestions` (migration `0007`). **Never the note.** The team doesn't see who sent it.
- **The team:** editors and super admins get a "New place suggested" email and a **Suggestions** screen in the admin. Each suggestion has its own page with the pin in Google Maps and the post. **Turn into a draft** opens "Add a place" filled in with the name, pin and area. **Not adding it** asks for an optional reason that only the team sees.
- **When the draft is published:** the suggestion is marked added, the person gets a "Your suggestion is live" email, and **their own spot becomes our place**, keeping its status and lists. It moves to the end of each list, because list order is numbered by the database.
- **When declined:** no email. Their spot stays private, and the Suggest box is hidden for it.
- **Clear my data** deletes their suggestions too. A place already added stays, because it's DropSpot's now.
- **Before deploying:** run migration `0007` on production, after `0006`.

## 11. Decisions (agreed 19 December 2026)

| Question | Agreed |
|---|---|
| Drop the "Paste link" tab and make the link an optional field? | **Yes** (section 2) |
| Should screenshots need a login? | **Yes.** It stops abuse without storing guests' IP addresses. Find on map works for guests |
| Which AI model? | **Claude Haiku 5.5** to start, tested on 50 screenshots first. Waiting for the Anthropic account |
| Which map search? | **Geoapify**, then **LocationIQ** when Geoapify's allowance is used up. Foursquare open places later |
| Are dropped places private to the person? | **Yes.** They can suggest them to DropSpot |
| Must people log in to suggest? | **Yes** |
| Does their spot become our place once published? | **Yes**, keeping its status and lists |
| Credit them on the public page? | **Not for now** |
| Email them when declined? | **No.** The spot just stays private |

## 12. Sources

Checked on 19 December 2026. Prices can change.

- [Geoapify pricing](https://geoapify.com/pricing)
- [LocationIQ pricing](https://locationiq.com/pricing)
- [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/)
- [Photon on GitHub](https://github.com/komoot/photon)
- [Foursquare Open Source Places](https://foursquare.com/resources/blog/products/foursquare-open-source-places-a-new-foundational-dataset-for-the-geospatial-community/)
- [Gemini pricing (summary)](https://www.morphllm.com/gemini-api-pricing). I couldn't confirm it on Google's own page, so check it before choosing Gemini.

**Not confirmed:**
- Geoapify's free limits came from summaries of its pricing page, so check them when creating the key.
- The token counts per screenshot are estimates until the 50-screenshot test.
- How well Foursquare's open data covers Hyderabad.
