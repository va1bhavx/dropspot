# DropSpot: admin, cities and places plan

Agreed on 19 December 2026. **Step 1 is built. The rest is a plan.**

It replaces the parts of [technical-guide.md](technical-guide.md) about the `places` table and the build order. How code is written is still in [development-guide.md](development-guide.md).

## 1. In short

- Places moved from `data/mock-places.json` into the database (step 1, done).
- A protected `/admin` area lets a team add, check and publish places, city by city.
- DropSpot covers **every kind of hidden gem**: food, cafes, work spots, parks, culture and more. Ordinary and chain places don't belong.
- Hyderabad launches first. More cities come one at a time.
- Once two cities are live, people get a city list in the sidebar and a short onboarding.

## 2. Decisions

| Question | Decision |
|---|---|
| Who adds places? | A team, with three roles (section 5) |
| Place addresses | `/hyderabad/cafe-niloufer`. Old `/place/...` links redirect. |
| Finding a place's position | Free OpenStreetMap search, then the editor drags the pin (section 8) |
| The 20 sample places | They become Hyderabad's first places, editable, with "Last checked" empty |
| City list and onboarding | Only shown once two or more cities are live |
| What counts as a place | Any kind of place, if it's a gem (section 3) |

## 3. What a place is

### Category and vibes

Every place has **one category** (what it is) and **some vibes** (how it feels). Both lists are kept in the database and edited in the admin, so a new filter needs no code.

| | Category | Vibes |
|---|---|---|
| How many | Exactly one | One to four |
| Examples | Food, Cafe, Work spot, Park and outdoors, Culture, Nightlife, Shopping, Stay | Aesthetic, Date spot, Budget, Late night, Quiet, Heritage, Family friendly |
| Used for | The main filter, and the pin's icon | Filter chips, and favourite vibes |

Today's vibe list in `data/place-filters.ts` mixes the two. "Street food" and "Desserts" become categories or vibes when we move.

### The details

| Field | Required | Notes |
|---|---|---|
| Name, city, area | Yes | Areas are a list per city, so "Banjara Hills" is always spelled the same |
| Position | Yes | Searched, dragged, typed as latitude and longitude, or "I'm here now" |
| Category, vibes | Yes | See above |
| **Why it's special** | Yes | One or two sentences. If nobody can write this, it isn't a gem. |
| Description | Yes | |
| Must try or must do | No | Dishes for food, "the rooftop at sunset" for others |
| Best time to go | No | |
| Good to know | No | The tip |
| How to find it | No | Such as "blue gate behind the petrol pump" |
| Famous places nearby | No | Up to five names, typed. They help in search too. |
| Google Maps link | No | Only when Google finds the wrong place by name |
| Cost for two, in ₹ | No | A number. The ₹ to ₹₹₹₹ level is worked out from it. |
| Opening hours | No | Makes an "Open now" filter possible later |
| Facts | No | Yes or no: veg friendly, Wi-Fi, power sockets, parking, family friendly, pet friendly |
| Source links | No | The Reels or videos it came from, credited to their creators |
| Emoji | Yes | Until we have icons per category |
| Status | Yes | Draft, Published or Closed |
| Last checked | No | Set when someone confirms the details are still right |

**Photos:** only our own, or ones the owner gave permission for. Never copy them from Google, Instagram or other sites. Until we have our own, link to the creators' Reels.

### Ids never change

A place's id, such as `cafe-niloufer`, is saved in people's spots and lists. So:
- **Renaming a place keeps its id.**
- **Places are never deleted, only marked Closed.** A closed place stays on people's own maps with a "Closed" label, and leaves Explore and search.

## 4. Database tables

New tables, next to the existing `profiles`, `spots`, `collections` and `collection_spots`:

| Table | What it stores |
|---|---|
| `cities` | Name, id (`hyderabad`), map centre and zoom, status: Draft, Coming soon or Live |
| `areas` | Each city's areas, with a name and id |
| `categories` | Name, id, emoji and order |
| `vibes` | Name, id and order |
| `places` | One row per place, with the fields in section 3 |
| `place_vibes` | Which vibes each place has |
| `place_sources` | The links behind a place |
| `team_members` | User id and role. Super admins are not stored here (section 5). |
| `place_changes` | Who changed what, when, and the values before and after |

Added later, with the Reel engine (section 13, step 4):

| Table | What it stores |
|---|---|
| `suggestions` | Places users added that aren't public yet |
| `reports` | "Closed", "Moved" or "Wrong details" reports from place pages |

**Rules:**
- `spots.place_id` keeps working unchanged, because place ids stay the same.
- Public pages only ever read **Published** places from **Live** cities.
- Only files in `lib/server/` read or change these tables, as for every table.

## 5. Roles and access

| Role | Can do |
|---|---|
| **Super admin** | Everything: cities, categories, vibes, team, publishing |
| **Editor** | Add, edit, publish and close places in every city |
| **Contributor** | Add and edit drafts. An editor checks and publishes them. |

- **Super admins are set by email** in the `SUPER_ADMIN_EMAILS` environment variable. The repo is public, so emails never go in code. This also means nobody can lock the owner out.
- **Inviting:** a super admin adds someone's email with a role. When that person logs in with the normal login, they get access. Removing them takes effect on their next request.
- **Every admin page and every admin change checks the role on the server.** Hiding a button is not protection.
- Logins are the same Neon Auth logins as everyone else's. If Neon Auth offers a second login step for admins, turn it on.

## 6. The admin area

A separate part of the app at `/admin`, with its own layout instead of the map frame. Built from shadcn's sidebar, data table and chart blocks. Made for desktop, but usable on a phone.

| Screen | What it does |
|---|---|
| **Home** | Counts: drafts waiting, places never checked or not checked in 6 months, places added this week. Later also new suggestions and reports. |
| **Places** | A table you can search and filter by city, area, category, status and "Last checked" |
| **Place form** | Add or edit a place, with a map to drag the pin and a preview of how it will look |
| **Cities** | Add a city, set its map centre and status, edit its areas |
| **Categories and vibes** | Add, rename and reorder them |
| **Team** | Invite people, change roles, remove access. Super admins only. |
| **History** | Every change, with who made it. Undo a change from here. |

The admin area is kept out of search engines: `noindex`, blocked in `robots.txt`, and left out of the sitemap.

## 7. Adding a place

1. **Search** for the name or area. The map moves close to it.
2. **Drag the pin** onto the exact spot.
3. **Fill in the details.** Name, city, area, category, vibes, "Why it's special" and description are required.
4. **Save as a draft.** Nothing is public yet.
5. **Publish**, after the editor ticks the checklist:
   - It's still open.
   - Someone on the team has been there, or checked it recently.
   - It isn't a chain or an ordinary place.
   - The pin is on the right building.

   Publishing sets "Last checked" to today.
6. **Later:** importing a spreadsheet of drafts, to start a new city quickly. Each draft still goes through steps 2 to 5.

## 8. Finding a place's position

| Option | Cost | Problem |
|---|---|---|
| Google Places | Free up to a monthly limit, then paid | Its terms don't allow keeping its positions permanently in our database |
| OpenStreetMap search | Free | Small or new places are often missing |
| The editor drags the pin | Free | A few seconds per place |

**We use OpenStreetMap search to get close, then the editor drags the pin.** The saved position is our own work, so there are no bills, limits or terms problems. Our map already shows OpenStreetMap data and credits it.

- The free public search allows about one search a second and asks to be named in requests. That's far more than a team typing needs. **Check its usage policy before building.**
- [technical-guide.md](technical-guide.md) plans a place directory from Foursquare's free open data, for matching what users add. When it's loaded, the admin search can use it too.
- When users' "Add a spot" needs to find places automatically, compare paid services again, with real numbers.

## 9. Cities in the app

### Addresses

| Page | Address |
|---|---|
| A city's Explore | `/hyderabad` |
| A place | `/hyderabad/cafe-niloufer` |
| A city's category or vibe | `/hyderabad/cafes`, `/hyderabad/late-night` |
| Old place links | `/place/cafe-niloufer` redirects permanently to the new address |
| `/explore` | Goes to the person's chosen city, or Hyderabad |

Category and vibe pages match what people search for, such as "late night food in Hyderabad". Each gets its own title, description and banner, like the pages in `data/page-seo.ts`.

### Choosing a city

- **With one live city:** nothing changes. No city list, no onboarding.
- **With two or more:** a city list appears in the sidebar, and at the top of the panel on phones. The choice is kept in the browser, and in the profile for logged-in people.
- **Coming soon cities** appear in the list, greyed out. Collecting emails for "Tell me when it's live" means updating the privacy page in the same change.
- **Collections can mix cities**, with a city filter at the top.
- **The map** opens at the chosen city's centre.

## 10. Onboarding

Shown once, only when two or more cities are live, and skippable.

1. **Your city:** a list, or "Use my location". Location is only asked for when the person taps it, and is used once to pick the nearest city, not stored.
2. **Your vibes:** pick up to three. These are today's favourite vibes.
3. **Keep your map:** an optional login, with what it gives them.

Everything can be changed later in Profile. Guests who skip it get the default city.

## 11. Filters

On a city's Explore page:
- **Category**, as the main row
- **Vibes**, as chips
- **Price** and **facts** such as veg friendly or Wi-Fi, in a "More filters" sheet
- **Open now**, once enough places have opening hours

All filters stay in the URL, as today.

## 12. How the public site changes

- **Places come from the database.** Today the browser filters a list built into the code. Instead, the server sends a city's published places to the page. That works well up to a few thousand places per city. Past that, searching moves to the server.
- **Saved spots from any city** are loaded by their ids, so Collections and Profile show them whatever city is chosen.
- **Publishing updates the site within seconds.** The place page, its city pages, its banner and the sitemap refresh without a redeploy.
- **Banners are made when first requested, then kept**, instead of all at build time.
- **Wording:** "Cafes and food spots" in `data/page-seo.ts`, the banners and Explore changes to cover every kind of gem.

## 13. Build order

Each step is usable on its own.

**Step 1 notes:** vibes are still the list in `data/place-filters.ts`, and `places.vibes` stores their ids. They get their own table with categories in step 3. `team_members`, `place_changes` and `place_sources` are added in step 2, when something uses them.

| Step | Build | Done when |
|---|---|---|
| 1 ✅ | The `cities`, `areas` and `places` tables, and the 20 places moved into them for Hyderabad | The live site looks the same, but reads from the database |
| 2 ✅ | Admin area: access, roles, team, places table, place form with pin, publishing, history | A contributor adds a draft, an editor publishes it, and it appears on the site within seconds |
| 3 | Categories, the new place details and filters, `/hyderabad` addresses, category and vibe pages | Old links redirect, and a park and a cafe both show correctly |
| 4 | The Reel engine: admin auto-fill, users' "Add a spot", suggestions and reports | A user's suggestion can be published by an editor in under a minute |
| 5 | A second city: city list, onboarding, Coming soon | Someone new picks a city and vibes, and sees that city's map |

**Step 2 notes:** there are no Cities or Categories screens yet. A new area is added from the place form. `place_sources` and the live preview of a place move to step 3. Place pages and banners are now made on their first visit, so addresses like `/place/<id>` for new places work without a deploy.

Before step 1, check the 20 sample places, or publish them with "Last checked" empty and check them in the admin.

## 14. Safety and privacy

- Every admin change is checked again on the server, with the same rules as the form.
- No user or AI text goes into `innerHTML`. Map pins stay React components placed with `MapMarker`.
- The change history keeps team members' user ids. The privacy page says so.
- Reports and suggestions store who sent them, so that abuse can be stopped. Add this to the privacy page when step 4 ships.
- Limit how many suggestions and reports one person can send in a day.

## 15. Still to decide

- The full list of categories and vibes.
- Whether places need their own photos at launch, and where they're stored.
- Which city comes second.
- Whether editors can work in every city, or only the ones they're given.
