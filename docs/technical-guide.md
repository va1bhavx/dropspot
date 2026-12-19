# DropSpot: simple technical guide

Written 16 December 2026. Use it with [user-flow.md](user-flow.md), which covers the screens.

## 1. Short answers

| Your question | Answer |
|---|---|
| Should I add places before users come? | Yes. Add 50 good ones by hand. |
| Is Next.js enough for the backend? | Yes. You don't need Express or a second server now. |
| Can Next.js send emails? | Yes. It asks an email service such as Resend to send them. |
| Where is AI used? | Only to read screenshots, captions and YouTube videos. |
| What will it cost? | Under ₹1,000 a month to start. Possibly close to ₹0. |
| Is it worth building? | Yes, as a portfolio project and a cheap test. As a business, it isn't proven yet. |

**About the budget:** you said ₹100,000 a month, but also that you don't have money for this. I planned for **under ₹1,000 a month**. You don't need more to launch.

## 2. The places you add first

Your idea is right: nobody should see an empty map. Keep three things separate:

| Type | What it is | Who sees it |
|---|---|---|
| **DropSpot picks** | Your 50 hand-picked places | Everyone, on Explore |
| **Place directory** | Thousands of Hyderabad places from Foursquare's open data | Nobody sees it as pins. It powers search and matching. |
| **My spots** | Places one person has saved | Only that person |

So a place you add is **not** automatically in a user's saved places. They tap **Save** to add it.

**On a new user's map:** show your picks as small, light pins and their own spots as bold pins. Add a "Show DropSpot picks" switch. Turn it off by default once they have 3 spots of their own.

**When someone drops a place you already have:**

> **Concu, Jubilee Hills** is already on DropSpot.
> [Save to My Map] [Not this place]

- If they've already saved it, show "Already on your map" and add the new link to that pin.
- If it's new to DropSpot, add it to the shared places only after a match or your check.

**For your 50 places, collect:** name, area, exact pin, type, vibe, must-try, rough price, veg or non-veg, and the date you last checked it. Use your own knowledge and the places' own websites. Don't copy details from Google Maps.

**A good mix:** 20 cafes, 12 restaurants, 10 street food spots, 8 late-night or date spots.

## 3. Next.js or a separate Node.js server?

**Stay with Next.js.** Its backend already runs on Node.js, so you aren't choosing between the two. Express would give you a second app to host, secure and fix, with no benefit today.

| Job | Can Next.js do it? |
|---|---|
| Save and load places, lists and profiles | Yes |
| Login | Yes, with Neon Auth |
| Send a screenshot to AI | Yes |
| Read YouTube and X links | Yes |
| Send emails | Yes, through Resend |
| Run a job once a day | Yes, with a Vercel cron job (a timer) |

Vercel's free plan lets one request run for up to 5 minutes. Reading a screenshot should take seconds.

**Move to a separate server only if:**
- one job regularly takes more than a few minutes
- you need live features, such as chat
- you have so many jobs that they need a waiting line

**To make moving easy later:** keep the real logic in plain files under `lib/server/`, and let your Next.js routes just call them.

## 4. What happens when someone drops something

```mermaid
flowchart TD
    A[User adds a link, screenshot, text or name] --> B[Check login and daily limit]
    B --> C{What is it?}
    C -- Name --> G[Search our places]
    C -- Instagram link --> D[Keep the link and ask for the name]
    C -- YouTube or X link --> E[Get the public text]
    C -- Screenshot or caption --> F[AI reads it]
    D --> G
    E --> F
    F --> G
    G --> H{How many matches?}
    H -- One --> I[Is this it?]
    H -- Two or three --> J[Pick the branch]
    H -- None --> K[Type the name or place the pin]
    I --> L[Save to My Map]
    J --> L
    K --> L
```

The most important rule: **AI suggests a name. Your database finds the place. The user confirms it.** AI never decides the location, because it can make one up.

## 5. How each link is read

You won't scrape pages. You'll use official doors where they exist.

| Link | How you read it | Cost | When |
|---|---|---|---|
| **Instagram** | Don't read it. Save the link and ask for the place name. | Free | v1 |
| **YouTube** | Ask YouTube's official API for the title and description. If the place isn't there, give the public video link to Gemini. | API is free within a daily limit. Gemini's YouTube reading is free while in preview. | After v1 |
| **X** | Use X's public embed service, which returns the post text. | Free | After YouTube |
| **Other websites** | Read the page title and description only. | Free | Later |

**Things to remember**
- YouTube's normal daily limit is 10,000 units, and one video lookup costs 1.
- Don't download YouTube videos. Keep the link and the confirmed place, and don't store YouTube's title or description for more than 30 days without refreshing it.
- Accept only YouTube, X and Instagram links at first. Letting your server open any address a user types is a security risk.
- If a link can't be read, always show "What's the place called?" Never show only an error.

## 6. How screenshots work

1. The user picks **one** image (JPG, PNG or WebP).
2. The browser shrinks it to about 1,400 pixels on the long side and under 1 MB. Vercel refuses requests above 4.5 MB.
3. Your Next.js backend checks the login, the file type and the limits.
4. It sends the image to Gemini and asks for a fixed set of answers.
5. Your backend checks those answers, then searches your places.
6. The user confirms.
7. **The screenshot is never saved.** You need no file storage in v1, and you aren't holding people's private chats.

**Ask AI for only these answers:**

| Answer | Example |
|---|---|
| Is there a place? | Yes |
| Name | Concu |
| Area | Jubilee Hills |
| City | Hyderabad |
| Type | Cafe |
| Must-try | Croissant |
| Words it saw | "concu jubilee hills" |
| More than one place? | No |

Tell it to leave an answer empty when it isn't sure. Showing "words it saw" helps you find out why a result was wrong.

**Limits to start with**

| Who | AI drops |
|---|---|
| Guest | 1 in total |
| Signed-in user | 10 a day |
| Everyone together | 100 a day |

When a limit is reached, saving by name still works. Limits protect your money if someone abuses the app.

## 7. Where AI is used, and where it isn't

| Use AI for | Don't use AI for |
|---|---|
| Reading a screenshot | Finding the exact location |
| Pulling a place out of a caption | Checking duplicates |
| Understanding a YouTube video | Search and Near me |
| | Emails, lists and profiles |

**Which model:** start with `gemini-3.1-flash-lite`. It is listed at $0.25 per million input tokens and $1.50 per million output tokens. Tokens are the small pieces AI reads and writes.

**Cost per drop (my estimate):** about ₹0.10 for a screenshot. I'd budget ₹0.25 to be safe, so 1,000 drops would be about ₹250.

**Free or paid?** Use the free tier for your own testing. Use the paid tier once real people upload screenshots. Google's terms say free-tier content can be used to improve its products and may be read by human reviewers.

Before choosing, test the model on 50 real screenshots. If it gets fewer than 40 right, try a stronger model.

## 8. Emails and notifications

You're right that people will forget the app. But too many messages make them leave, so each one must be useful.

**Use Resend.** The free plan gives 3,000 emails a month and **100 a day**. Don't build your own mail server: it's hard work, and your emails would probably land in spam.

| Email | When | Version |
|---|---|---|
| Login code | When they sign in | v1 |
| "You saved 4 places, but haven't visited any yet" | At most once a week, only if they agreed | v1 |
| "One drop still needs a place" | Once, 2 days later | v1 |
| "Someone saved a spot from your list" | At most once a day | Later |

**How the weekly email works**
1. A timer runs your Next.js job once a day. On Vercel's free plan, it can start up to an hour late.
2. The job finds people who are due an email and have something worth hearing about.
3. It sends to **60 people a day at most**, leaving 40 for login codes.
4. It saves the date sent, so nobody gets it twice.

Spreading emails over the week covers about 400 users for free. Sending everyone an email on Friday would hit the 100-a-day limit.

**You also need to:**
- connect your domain to Resend so emails don't look fake
- give every reminder an unsubscribe link
- connect Resend to Neon Auth for login codes, because Neon's shared sender has a limited sending rate
- protect the daily job with a secret key, so strangers can't run it

**Phone notifications** are free to send, but on iPhone they work only after someone adds DropSpot to their Home Screen. Add them after v1.

**Inside the app**, show small reminders too: "You're near 2 saved spots" after they tap Near me, or "Did you go to Concu?" after they asked for directions.

## 9. How people move around

Use the same five buttons everywhere, at the bottom on phones and in the sidebar on desktop:

**Explore | My Map | + | Lists | Profile**

Your current menu has only Explore, Collections and Profile, and there is no + on phones.

**A first visit should feel like this:**
1. The map opens with your 50 picks. No popup and no login.
2. They tap a place and see why it's good.
3. They tap Save or +.
4. They sign in, and the place is already saved.
5. The pin drops on their map: "Saved. 2 more to start your first list."

**Rules for a smooth feel**
- Keep the map visible behind everything.
- While AI reads, show what is happening: "Reading your screenshot", then "Finding the place".
- Every screen has one main button.
- Every failure offers a next step.

## 10. What to ask users for

Ask late, ask little, and give something back each time.

| Information | When to ask | What they get |
|---|---|---|
| Email | When saving | Their map is kept |
| Their usual area | After the first save | Nearby picks first |
| Favourite vibes (pick up to 3) | After 3 saves | Better picks |
| Veg or non-veg | With vibes | Fewer useless suggestions |
| Current location | When they tap Near me | Saved spots by distance |
| Permission for weekly email | After 3 saves | Useful reminders |
| Username and photo | When they first share publicly | A nicer shared list |

All of these except email can be skipped. Don't ask for phone number, date of birth, contacts or constant location tracking. Use the current location once and don't store it.

Add a simple privacy page and a "delete my account" button. Check India's data protection rules (the DPDP Act) before a public launch.

## 11. Profile and lists

**Profile, as the owner sees it**
- Photo, name and username
- Two numbers: spots saved and spots visited
- Their lists
- Settings: area, vibes, veg or non-veg, emails, sign out, delete account

**Profile, as visitors see it:** photo, name, username and public lists only.

**Lists**
- Offer ready-made names to start: "Date nights", "Work cafes", "Late night", "Must try".
- One spot can be in many lists.
- Each list is private, link only or public. New lists are private.
- Notes and visited status are never sent to visitors.

## 12. The database in simple words

**Update, 19 December 2026:** the plan for places, cities and the admin area is now in [admin-and-cities-plan.md](admin-and-cities-plan.md). It replaces the `places` row below.

| Table | What it stores |
|---|---|
| `profiles` | Name, username, photo, area, vibes, email choice |
| `places` | One row per real place, shared by everyone. A `featured` mark shows your 50 picks. |
| `spots` | "This person saved this place", with their note, must-try and visited date |
| `spot_sources` | The links behind a saved spot |
| `drops` | What they added, what AI guessed and what they chose |
| `collections` | A list's name, owner and privacy |
| `collection_spots` | Which spots are in which list |
| `email_log` | Which email went to whom, and when |

**Two rules that prevent most problems**
- One person can save the same place only once. Make the database enforce it.
- Every request for private data checks who is asking, on the server.

For search, use Postgres's built-in `pg_trgm` feature. It finds "Concu" even if someone types "conku".

## 13. Monthly cost

I used ₹90 for $1, so check the current rate.

The 1,000-user column assumes 5 AI drops per person a month. You'd need to raise the 100-a-day limit to about 200 by then. Weekly emails to more than about 400 people need Resend's paid plan.

| Item | Starting out | About 1,000 users | Running as a business |
|---|---|---|---|
| Hosting (Vercel) | ₹0 | ₹0 if still non-commercial | ₹1,800 |
| Database and login (Neon) | ₹0 | ₹0 to ₹1,500 | About ₹1,500 |
| Emails (Resend) | ₹0 | ₹0 to ₹1,800 | ₹1,800 |
| AI (Gemini) | ₹0 to ₹250 | ₹500 to ₹1,250 | Grows with use |
| Map (CARTO) | ₹0 | ₹0 up to 1 million tile requests | Check usage |
| Domain | About ₹70 | About ₹70 | About ₹70 |
| **Total** | **Under ₹400** | **About ₹600 to ₹4,600** | **₹5,200 plus AI** |

**Watch out for**
- Vercel's free plan is for personal, non-commercial use. Move to a paid plan before you earn money.
- Neon's free plan gives 1 GB of database space. Load only Hyderabad places, not the whole Foursquare file.
- Neon's free database sleeps after 5 minutes without use, so the first visit after a quiet spell can be slower.
- CARTO costs $500 a month if you pass 1 million commercial tile requests. Track this number.
- Set a budget alert in Google Cloud, and keep the 100-drops-a-day limit. An alert only warns you. The limit is what stops the spending.

## 14. Backend build order

**Update, 19 December 2026:** the database and login (steps 2 and 4) are done. For places, cities and the admin area, follow section 13 of [admin-and-cities-plan.md](admin-and-cities-plan.md) first. The rest of this table still applies after it.

| Step | Build | You're done when |
|---|---|---|
| 1 | Check 50 places against Foursquare | At least 40 match the right branch |
| 2 | Connect Neon and create the tables | Your 50 picks load from the database |
| 3 | Load the Hyderabad directory and search | Typing "conku" finds Concu |
| 4 | Login with Google and email code | You can sign out, return and see your spots |
| 5 | Save by name, with an optional link | Duplicates can't be created |
| 6 | Screenshot and caption reading, with limits | 40 of 50 test images are right |
| 7 | Lists and share links | A friend can open a list but can't see your notes |
| 8 | Emails and the daily job | A test user gets one email, not two |
| 9 | Test with 20 real people | You have answers for the last section |
| 10 | YouTube, then X | Only if test users want them |

After step 5 you already have a complete app without AI.

## 15. Is it worth building?

**My honest answer: yes, but build it as a cheap test, not as a sure business.**

| As a... | My view | Why |
|---|---|---|
| Portfolio project | **Strong yes** | It shows maps, AI, login, a database, emails and sharing in one real product |
| Useful app for you and friends | **Likely yes** | The problem is real and running it costs little |
| Business | **Not proven** | Many apps already save Reels to a map, and Google can add the same features |

**What's in your favour**
- The problem is easy to understand.
- You can start small, in one city you know.
- Shared lists can bring new people for free.

**What could kill it**
- People enjoy saving places but never go.
- Typing the name feels slower than tapping Save on Instagram.
- New cafes are missing from the place data.
- People try it once and forget it.

**Let 20 real users decide.** After 4 weeks:

| What you see | What to do |
|---|---|
| 8 or more still use it weekly, and 5 or more visited a saved place | Keep going |
| People open shared lists but don't save their own | Focus on city guides instead |
| Fewer than 5 use it weekly | Stop adding features and find out why |

These numbers are my suggestions, not industry standards.

**Don't spend more than ₹1,000 a month until you pass this test.** Even if the business doesn't work, you'll have a strong project and will have lost very little money.

## Sources

Checked on 15 and 16 December 2026. Prices can change.

- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby), [cron jobs](https://vercel.com/docs/cron-jobs/usage-and-pricing), [function limits](https://vercel.com/docs/functions/limitations), [fair use](https://vercel.com/docs/limits/fair-use-guidelines)
- [Neon plans](https://neon.com/docs/introduction/plans), [Neon Auth production checklist](https://neon.com/docs/auth/production-checklist.md)
- [Resend limits](https://resend.com/docs/knowledge-base/account-quotas-and-limits)
- [Gemini pricing](https://aistudio.google.com/docs/pricing), [Gemini terms](https://aistudio.google.com/docs/terms), [video reading](https://ai.google.dev/gemini-api/docs/video-understanding)
- [YouTube video lookup](https://developers.google.com/youtube/v3/docs/videos/list), [YouTube rules](https://developers.google.com/youtube/terms/developer-policies)
- [X embed service](https://docs.x.com/x-for-websites/oembed-api)
- [CARTO basemaps](https://docs.carto.com/faqs/carto-basemaps)

**Not confirmed:** the exact Gemini Flash-Lite prices came from a summary of Google's page, so check them before adding billing. I also haven't tested Foursquare's Hyderabad data.
