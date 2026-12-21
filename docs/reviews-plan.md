# DropSpot: reviews (plan)

Written on 21 December 2026. **Agreed and built.** How code is written is in [development-guide.md](development-guide.md).

## 1. Why

We add most places ourselves, so people can't tell if real people like them. Reviews from people who have been there make a place easier to trust. This replaces the early decision in [user-flow.md](user-flow.md) to leave reviews out.

## 2. What people see

At the bottom of every place, in Explore and on its own page:

- **A score,** such as "8 of 10 say it's worth it", once there are 3 reviews. With fewer, one person would decide it.
- **Most recommended dishes,** once there is a score.
- **Cards to swipe through:** a card to add a review (or your own review), then the 10 newest. "See all" opens every review.
- **"Checked by DropSpot on…",** when the team has checked the place.

A review is quick to write:

| Part                                                  | Needed?     |
| ----------------------------------------------------- | ----------- |
| 👍 Worth it, 😐 It's okay or 👎 Skip it               | Yes         |
| What's good here, picked from the place's "Must try"  | No          |
| Something else: their own favourite, up to 40 letters | No          |
| A tip, up to 200 letters                              | No          |
| Show my first name, or "A DropSpot user"              | On at first |

Marking a place as Visited asks "How was it?". Posting a review marks the place as Visited.

## 3. Rules that keep it honest

- Anyone can read reviews. Writing one needs a login. One review per person for each place, and 5 new ones a day.
- Bad reviews stay. The team hides only spam, abuse, personal details and reviews of the wrong place.
- Team members' reviews say "DropSpot team" and don't count in the score.
- We never add made-up reviews, and never call a review "verified", because we can't check that someone went.
- Links, emails and phone numbers are refused.

## 4. For the team

- People can report a review. Editors and super admins get an email and a notification for its first report.
- `/admin/reviews` lists reported ones first, with Keep, Hide and Show. Every decision is saved in `review_changes`.
- **People also love:** a place's admin page lists the favourites people typed, and how many people typed each. "Add to Must try" puts one on the place, and earlier reviews then count towards it. An editor decides, because people misspell things and joke.
- In social posts, share only totals ("picked by 4 people"), never a name or a tip without asking.
- "Mark as checked" on a published place updates its "Checked by DropSpot" date.

## 5. Not now

| Idea                                            | Why it waits                        |
| ----------------------------------------------- | ----------------------------------- |
| The score in the Explore list, or sorting by it | Most places need reviews first      |
| Photos                                          | They need file storage and checking |
| Stars in Google's results                       | Only worth it with many reviews     |
| Replies and likes                               | They need much more moderating      |
