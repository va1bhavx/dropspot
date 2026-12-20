# DropSpot: nudges (plan)

Written on 20 December 2026. **Step 1 is built, at 4 days a week. Steps 2 and 3 are not.** Everyone who turned notifications on before nudges existed has them off, because they never agreed to them.

How code is written is in [development-guide.md](development-guide.md).

## 1. In short

A **nudge** is a short, funny notification that reminds people DropSpot exists at the moment they're deciding where to eat. It always opens something useful: a place, or a short list.

| Step | What it does                                                                       | Costs us |
| ---- | ---------------------------------------------------------------------------------- | -------- |
| 1    | **Nudges for everyone**: our own written lines, sent at the right time of day      | ₹0       |
| 2    | **Send fewer to people who ignore them**, and count taps to learn which lines work | ₹0       |
| 3    | **Personal nudges** about a spot someone saved and hasn't visited                  | ₹0       |

Each step is finished and tested before the next one starts.

## 2. How often

**Suggested: 4 days a week, never more than one a day.** Not two a day.

| Day               | When it arrives (India time) | Why then                              |
| ----------------- | ---------------------------- | ------------------------------------- |
| Wednesday, Friday | 5:30 to 6:30 pm              | People are deciding about the evening |
| Saturday, Sunday  | 10:30 to 11:30 am            | People are planning the day           |

Why not twice a day:

- **Many people turn notifications off completely** when there are too many, and we can't ask again. Then we also lose new places and our own messages.
- **Chrome can remove our permission itself.** It does this for sites that send a lot and that people rarely use. Installed apps are exempt.
- **We have about 20 places.** Two a day would repeat itself within weeks.
- Zomato can send more because people already order from it every week. We have to earn that first.

It's easy to raise later. Getting back someone who turned us off isn't.

**One a day in total.** If a new place was announced or the team sent a message that day, the nudge is skipped.

## 3. What they say

**The rules**

1. **True.** Only facts we have: the place, its dishes, its best time.
2. **No tricks.** No false hurry ("only 2 hours left"), no fake activity ("someone liked your spot"), and nothing that looks like a message from a person or a bank.
3. **The joke is about the situation**, never about someone's body, religion or relationship.
4. **It delivers.** The page it opens is what the line promised.
5. **Short.** The title carries the joke, because phones cut off the rest.

**Sample lines**

| Title                                            | Message                                                                            | Opens            | When         |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- | ---------------- | ------------ |
| Your 6 pm meeting is with chai ☕                | Attendees: you and one Osmania biscuit. Agenda: nothing.                           | Cafe Niloufer    | Weekday      |
| The fridge hasn't changed since you last checked | These late-night spots, on the other hand, have food.                              | Late Night       | Weekday      |
| "Let's go somewhere" 💬                          | Said in every group chat. Planned in none. Here's a list, just send one.           | Explore          | Any          |
| Ordering in again? Your shoes are worried 👟     | Take them out for a bit. Street food counts.                                       | Street Food      | Weekday      |
| Dinner was just the trailer 🍨                   | One thing to ask at Famous Ice Cream: which fruit is in season?                    | Famous Ice Cream | Weekday      |
| Someone has to pick the place 🫵                 | Tonight it's you. They have opinions. You have a map.                              | Explore          | Friday       |
| That Reel you saved? It misses you               | Put the spot on your map before 200 more Reels bury it.                            | Add a spot       | Any          |
| The month is long. The wallet isn't 💸           | Good food that doesn't need a salary credit first.                                 | Budget Eats      | 25th onwards |
| Your sofa can manage one day alone 🛋️            | It's the weekend. Pick a spot before it notices.                                   | Explore          | Weekend      |
| Charminar without the crowd exists               | It's just early. Set an alarm for tomorrow: Nimrah Cafe, Irani chai, tie biscuits. | Nimrah Cafe      | Saturday     |
| The lake has a sunset planned today 🌅           | Bring chaat. Eat Street, then a walk along the water.                              | Eat Street       | Weekend      |
| Croissant first, plans later 🥐                  | Conçu is best in the late afternoon. Check the pastry counter before the menu.     | Conçu            | Weekend      |

We start with about 40 lines, so none repeats for roughly 10 weeks. I write them, and **you approve every line before it's used**.

They're written in advance, not by AI when they're sent. That keeps them free, true and checked by a person.

## 4. What people see

- **Their own switch** in Settings: "Food ideas. Up to 4 a week, when you might be deciding where to go." Turning it off keeps new places and news.
- **The invite card on Explore says so before they agree.** It now promises only new spots, so it must change to: "New spots, and a food idea a few times a week. Turn it off at any time."
- If nobody sees a nudge for 4 hours, it's dropped. A lunch idea at midnight is just noise.

## 5. What the team sees

On **Admin → Notifications**, for super admins:

- the **next nudge**, and when it goes
- a **Pause** button, for sad news or a sensitive day, which works without a deploy
- sent nudges in the same table as everything else

## 6. How it works

- **The timer** is Vercel's own cron, set in `vercel.json`. On the free plan each one can run once a day and arrives at any minute within its hour, which is why the times above are ranges.
- It calls `app/api/cron/nudge/route.ts`, which refuses anyone without the `CRON_SECRET`.
- **The lines** are in `data/nudges.ts`: an id, title, message, page, and the days it suits.
- `lib/server/nudges.ts` picks the line that suits today and was sent longest ago. It skips lines about a place that's closed or not published.
- Sending reuses `notifyEveryone()`, with a new kind, `nudge`.
- **Never twice:** Vercel says a cron can sometimes run twice. The database allows only one nudge per date, so a second run stops.
- **Database:** a `wants_nudges` column on `push_devices`; `nudge_id` and `nudge_date` on `notifications`; and `nudge_changes`, which keeps who paused and resumed. One migration.

## 7. Step 2: send fewer to people who ignore them

- Save the date DropSpot was last opened on each device. The app already contacts our server when it opens, so this adds no new request.
- **Opened today:** no nudge. They haven't forgotten us.
- **Not opened for 30 days:** one a week, not four.
- **Not opened for 90 days:** none, until they come back.
- Count taps per nudge, as a number only, never who. After a month, drop the weakest lines and write more like the best.

The privacy page gets both changes in the same step.

## 8. Step 3: personal nudges

For logged-in people with a spot on "Want to go" for at least 2 weeks:

> **Conçu is still on your list 🥐**
> You saved it 3 weeks ago. The croissants have been very patient.

This is the most useful one: it's about a place they chose themselves.

- It replaces that day's general nudge, so it never adds one. At most one a week.
- Never the same spot twice, and never a visited one.
- Only DropSpot's places, never ones people added themselves, because those can be private and notifications show on locked screens.
- Guests get only the general ones, because their spots stay in their browser.

## 9. Cost

| Part          | Free because                                                   |
| ------------- | -------------------------------------------------------------- |
| Sending       | Google, Apple, Mozilla and Microsoft don't charge for web push |
| The timer     | Cron is included in Vercel's free plan                         |
| Running it    | About 17 short runs a month, out of 1,000,000                  |
| The database  | One small row per nudge                                        |
| Writing lines | Written in advance, no AI service                              |

**The limit to watch:** one run can take up to 5 minutes. With 50 sent at once, that's enough for several thousand devices. Past that we'd split the work, still for free.

## 10. Not now

- **Weather lines** ("It's raining. Chai?"): they need another service. Good for later.
- **Near you:** we promise never to send anyone's location to our server.
- **The same by email:** email has a daily limit on the free plan, and people forgive it less.

## 11. Decided

1. **How often:** 4 days a week, at most one a day.
2. **Language:** simple English, with a Hindi or Hyderabadi line now and then.

**Done when:** a nudge arrives on a real phone at the right time, opens the right page, never arrives twice, and stops with the switch and with Pause.
