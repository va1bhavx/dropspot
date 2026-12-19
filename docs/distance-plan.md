# DropSpot: how far is it? (distance plan)

Written on 19 December 2026. **Steps 1 and 2 are built. Step 3 is a plan.**

How code is written is in [development-guide.md](development-guide.md).

## 1. In short

People can see how far each place is from them, in two ways:

- **From home.** They set their home once, on their profile. Every place then shows "2.4 km from home".
- **From where they are now.** They tap "Use my location". Every place then shows "800 m from you".

The distance appears on the place's details, in the place list and on the place's own page. A **Directions** button opens Google Maps with the route from home or from where they are.

**It costs nothing to run.** The browser works out the distance itself. No paid map, routing or location service is used (section 8).

## 2. What changed from the first idea

| First idea | Refined |
|---|---|
| Only for logged-in people | Works for **guests too**, kept in the browser, like saved spots. Logged-in people also keep their home in their account, so it's on every device. |
| Two separate features | **One "Distance from" switch** with two choices, Home and Here. A place shows one distance at a time, so the screen stays calm. |
| Show the distance | Show it **honestly**: a straight-line distance, labelled as such. For the real route and time, the Directions button hands over to Google Maps, for free. |
| Ask for location on the profile | Ask **only when someone taps a button**, never when a page opens. People who say no lose nothing. |
| Store the exact home | Store home **rounded to about 100 m**, which is enough for distances and doesn't pinpoint a front door. "Here" is **never stored or sent** anywhere. |

## 3. Decisions to make

| Question | Recommended |
|---|---|
| Keep a logged-in person's home in their account? | **Yes**, rounded to about 100 m, the same way saved spots sync. Guests keep it only in their browser. |
| Let guests use it? | **Yes**. Every page must already work for guests, and nothing is sent anywhere. |
| Add "Nearest first" and "Within 2 / 5 / 10 km" to Explore? | **Later**, as step 3, once people use distances. |
| Search for an address when setting home? | **No** (section 8). People tap "Use my location", or pick their area and drag the pin. |

## 4. What people see

### On the profile: "Home"

A new profile section, under Favourite vibes:

- **Not set:** "Set your home to see how far each place is." Two buttons: **Use my location** and **Pick on the map**.
- **Pick on the map** opens a modal with a small map. They pick their area from a list (our own `areas`, such as Banjara Hills) to jump there, then drag the pin or tap the map. **Save home**.
- **Set:** a small map preview with the pin, "Near Banjara Hills", and two buttons: **Change** and **Remove**.
- The description says how it's kept: "Saved to your account, rounded to about 100 m" for logged-in people, or "Saved only on this device" for guests.

### On every place: the distance

- Under the place's name, after "area · type · price": **"2.4 km from home"** or **"800 m from you"**.
- In the place list, each row gets the short form at the end: "· 2.4 km".
- A small info tooltip on the place details: "In a straight line. The route is usually a bit longer."
- **Directions** sits next to "Open in Google Maps" and opens Google Maps with the route from home or from where they are.

### The "Distance from" switch

- Shown at the top of Explore's list and on place details, only once home is set or location is on.
- Two choices: **Home** and **Here**. A choice that isn't available yet ("Here" before location is on) asks for it when tapped.
- The last choice is remembered on this device.
- With neither set, place details shows one quiet line: **"How far is it? Set your home or use your location."** It opens the same choice as the profile. No pop-ups and no nagging.

### On the map

- Home shows as a small 🏠 pin, and "Here" as a blue dot, both placed with `MapMarker` like the place pins.
- Neither is shown until it's set.

### Rules for showing distances

| Distance | Shown as |
|---|---|
| Under 1 km | "650 m" (rounded to 50 m) |
| 1 to 10 km | "2.4 km" |
| 10 km or more | "12 km" |
| Over 100 km | "Far from Hyderabad" (home is in another city) |

If the browser says the location is rough (worse than 1 km, common on laptops), the distance shows "about" in front: "about 3 km from you".

## 5. When things go wrong

Every case says what to do next, as the guide asks.

| Case | What people see |
|---|---|
| They say no to location | "Location is off for DropSpot. You can allow it in your browser's settings, or set your home instead." Shown with shadcn's `Alert`. |
| The browser has no location (old browser, blocked by the device) | "Your browser can't share your location. Set your home instead." |
| It takes too long (over 10 seconds) | "Couldn't find your location. Try again, or set your home." With a **Try again** button. |
| They're far from Hyderabad | Distances say "Far from Hyderabad", and nothing breaks. |

## 6. How it's built

### Plain functions (`lib/`)

- `lib/distance.ts`: `getDistanceKm(from, to)`, the haversine formula (the standard way to measure between two points on a globe), and `formatDistance(km, isApproximate)` for the rules above. No packages needed.
- `lib/directions.ts`: `getDirectionsUrl(from, place)`, which builds a free Google Maps link. It's a plain link, with no API key or cost.
- `lib/home-location.ts`: `setHome()` and `removeHome()`, which round to about 100 m, save to the browser and, when logged in, to the account. This follows how `lib/saved-spots.ts` works.

### Browser state

- **Home:** a new `homeLocationStore` made with `createBrowserStore`, added to `lib/local-data.ts`, so logging out and "Clear my data" remove it too.
- **Here:** kept only in memory while the page is open. After a refresh, one tap gets it again (the browser remembers the permission). It's never stored or sent.
- **The switch choice** (Home or Here): a small browser store. It isn't personal, so it doesn't need to be in `local-data.ts`.

### Hooks (`hooks/`)

- `use-home-location.ts`: reads home.
- `use-current-location.ts`: asks the browser for the position on request, with states for asking, found, refused, unavailable and timed out.
- `use-distance-from.ts`: combines the switch, home and here into one starting point, or none. Every screen that shows distances uses only this.

### Components

| File | Job | shadcn used |
|---|---|---|
| `components/profile/home-location.tsx` | The profile's Home section | `Button`, `Item` |
| `components/distance/set-home-modal.tsx` | Pick the area and drag the pin | `ResponsiveModal` (Dialog and Drawer), `Field`, `FormSelect` (Select) |
| `components/shared/pin-picker-map.tsx` | A map with a draggable pin, **moved out of the admin's `location-picker.tsx`**, so the admin and the profile share it | none (MapLibre) |
| `components/distance/distance-from-switch.tsx` | Home or Here | `ToggleGroup` |
| `components/distance/place-distance.tsx` | "2.4 km from home", with its tooltip | `Tooltip` |
| `components/distance/location-problem.tsx` | The messages in section 5 | `Alert` (**to install**: `pnpm dlx shadcn@latest add alert`) |
| `components/map/home-marker.tsx`, `you-marker.tsx` | The map pins | none |

The modal gets a new id, `set-home`, in `hooks/use-url-modal.ts`, so a refresh keeps it open. Coordinates never go in the URL.

### Database (only for logged-in people's home)

- Two nullable columns on `profiles`: `home_lat` and `home_lng`, stored already rounded.
- A new account change, `set-home`, described in `lib/server/account-changes.ts` and handled in `lib/server/account-data.ts`. The server checks the numbers are real coordinates and rounds them again.
- Guests' homes are added to the account when they log in, the same way their spots are.

## 7. Privacy

- **Here** never reaches our server. It isn't stored or logged. It leaves the browser only if the person taps Directions, which opens Google Maps with it as the start.
- **Home** is rounded to about 100 m before it's saved. Guests keep it only on their device.
- Both can be removed at any time: **Remove** on the profile, or "Clear my data", which removes home too.
- `app/privacy/page.tsx` is updated in the same change: what's kept, why, and that the location is only used in the browser to work out distances.
- The browser asks permission only after someone taps "Use my location". Never on page load.

## 8. Why it's free, and what we're not using

| Need | What we use | Cost |
|---|---|---|
| Where someone is | The browser's own location feature | Free |
| Distance between two points | A short formula, worked out in the browser | Free |
| The route and travel time | A link that opens Google Maps' directions | Free (no API) |
| The map for picking home | The MapLibre map and CARTO tiles we already use | Already in use |
| Keeping home in the account | Two columns in the existing `profiles` table | Tiny |

**Not used, on purpose:**

- **Paid routing services** (Google Directions API, Mapbox): they charge per request, and every place in the list would need one.
- **Free public routing servers** (OSRM's demo server): their rules don't allow production use, and they can stop working at any time.
- **Address search with OpenStreetMap's Nominatim** for everyone: its rules allow about one search a second for the whole site, from our one server. Public use could get us blocked, and that would break the admin's search too. Running our own costs money.
- **Travel-time guesses** ("about 15 minutes"): with Hyderabad traffic they'd often be wrong, and the guide says never to show fake information. Google Maps gives the real time for free.

## 9. Build order

Each step is usable on its own.

| Step | Build | Done when |
|---|---|---|
| 1 ✅ | `lib/distance.ts`, "Use my location", the distance on place details, the list and the place page, and the Directions button | Someone taps "Use my location" and sees how far each place is, and can open the route |
| 2 ✅ | Home on the profile: the pin-picker modal (shared with the admin), the browser store, account sync, the switch, map pins, and the privacy page | A logged-in person sets home on their phone and sees distances from home on their laptop |
| 3 (later) | "Nearest first" and "Within 2 / 5 / 10 km" in Explore | Someone finds the closest gems in two taps |

**Step 1 notes:**
- A **Distances** toggle (shadcn `Toggle`) sits in the Explore list's header, so people can turn distances on without opening a place. Turning it off forgets the location.
- The place details say "in a straight line" as plain text instead of a tooltip, because tooltips don't work with touch.
- `getDirectionsUrl()` lives in `lib/places.ts`, next to `getGoogleMapsUrl()`, and shares its search text.
- Distances also show in Collections' lists, because they use the same place list.
- Map pins for "Here" and home come with step 2.

**Step 2 notes:**
- The profile has one **Set your home** button, not two. The modal has both "Jump to an area" and "Use my location", and the person always sees the pin before saving. A laptop's location can be kilometres off, so it's never saved without a look.
- The profile shows "Near Banjara Hills" (the area of the closest place) instead of a small map, so the profile doesn't load a second map.
- Explore shows the **Home / Here** switch once home is set, and the **Distances** toggle before that (`DistanceControl`).
- Choosing Here asks for the location. If that fails, distances stay measured from home and a toast says why.
- The "you" dot uses the theme's primary colour, to follow the styling rules.
- `0005_add_home_location.sql` must be run on production before this is deployed.

## 10. How we'll check it

- **The maths:** distances between known Hyderabad points match Google Maps' straight-line measure, within 1%.
- **Every case in section 5**, including saying no to location, on a phone and on a laptop.
- **Guests:** set home, log in, and check it's added to the account. Log out and check it's gone from the browser.
- **Privacy:** with the browser's network tools open, using "Here" sends nothing to our server.
- **Phone and desktop, light and dark, keyboard and screen reader.** The switch and the buttons have labels.
