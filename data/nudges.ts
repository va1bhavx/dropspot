// Short, funny notifications that remind people of DropSpot while they decide
// where to eat. See docs/nudges-plan.md.
//
// The rules: every line is true, has no false hurry or fake activity, jokes
// about the situation and never about the person, and opens what it promises.
// Weekday lines arrive around 6 pm, and weekend lines around 11 am.

export type NudgeTime =
  "any" | "weekday" | "friday" | "weekend" | "saturday" | "month-end"

interface NudgeText {
  /** Never change or reuse an id: it's how we know when a line was last sent */
  id: string
  /** Carries the joke. Up to 60 letters, because phones cut off the rest. */
  title: string
  /** Up to 160 letters */
  body: string
  time: NudgeTime
}

/** Opens a place or another page. A closed place's lines are skipped. */
export type Nudge = NudgeText &
  ({ placeId: string; path?: never } | { path: string; placeId?: never })

/** Sent in this order first, then whichever was sent longest ago. */
export const NUDGES: Nudge[] = [
  // Month end. First, because they fit only a few days a month.
  {
    id: "long-month",
    time: "month-end",
    path: "/explore?vibe=budget-eats",
    title: "The month is long. The wallet isn't 💸",
    body: "Good food that doesn't need a salary credit first.",
  },
  {
    id: "salary-loading",
    time: "month-end",
    path: "/explore?vibe=budget-eats",
    title: "Salary: loading… ⏳",
    body: "Hunger: already here. These spots get along with both.",
  },

  // Weekday evenings
  {
    id: "meeting-with-chai",
    time: "weekday",
    placeId: "cafe-niloufer",
    title: "Your 6 pm meeting is with chai ☕",
    body: "Attendees: you and one Osmania biscuit. Agenda: nothing. Venue: Cafe Niloufer.",
  },
  {
    id: "fridge-check",
    time: "weekday",
    path: "/explore?vibe=late-night",
    title: "The fridge hasn't changed since you last checked",
    body: "These late-night spots, on the other hand, have food.",
  },
  {
    id: "pick-the-place",
    time: "friday",
    path: "/explore",
    title: "Someone has to pick the place 🫵",
    body: "Tonight it's you. They have opinions. You have a map.",
  },
  {
    id: "worried-shoes",
    time: "weekday",
    path: "/explore?vibe=street-food",
    title: "Ordering in again? Your shoes are worried 👟",
    body: "Take them out for a bit. Street food counts.",
  },
  {
    id: "dinner-trailer",
    time: "weekday",
    placeId: "famous-ice-cream",
    title: "Dinner is just the trailer 🍨",
    body: "The main show is at Famous Ice Cream, after. Ask which fruit is in season.",
  },
  {
    id: "aaj-nakko",
    time: "weekday",
    path: "/explore",
    title: "Ghar ka khana? Aaj nakko 🙅",
    body: "Sorry, dal. It's one evening. Let's find somewhere good.",
  },
  {
    id: "pani-puri-therapy",
    time: "weekday",
    placeId: "gokul-chat",
    title: 'Pani puri has never sent a "quick call?" message',
    body: "Gokul Chat, Koti. It gets busy after work, because everyone else figured this out too.",
  },
  {
    id: "friday-arrived",
    time: "friday",
    path: "/explore?vibe=late-night",
    title: "Friday has arrived. Please receive it 🎉",
    body: "It's carrying late-night plans and needs someone to say yes.",
  },
  {
    id: "portion-size",
    time: "weekday",
    placeId: "shah-ghouse",
    title: "This biryani needs a second person 🍚",
    body: "Portions at Shah Ghouse are large, so share. Now choose that person wisely.",
  },
  {
    id: "after-eight",
    time: "weekday",
    placeId: "dlf-street-food",
    title: "Some streets wake up after 8 pm 🌙",
    body: "DLF Street Food Lane is one of them. Dosa, Maggi, kebab rolls. You have time to get ready.",
  },
  {
    id: "chai-chalein",
    time: "weekday",
    path: "/explore?q=chai",
    title: "Chai peene chalein? ☕",
    body: "That's it. That's the notification.",
  },
  {
    id: "date-homework",
    time: "friday",
    path: "/explore?vibe=date-spot",
    title: '"You decide" is not a plan 💐',
    body: "But this list of date spots is the start of one.",
  },
  {
    id: "laptop-view",
    time: "weekday",
    path: "/explore?vibe=work-friendly",
    title: "Your laptop would like to see other walls 💻",
    body: "Work-friendly cafes, for tomorrow's version of you.",
  },
  {
    id: "open-mic-chai",
    time: "weekday",
    placeId: "lamakaan",
    title: "Chai, samosa, and something to talk about after",
    body: "Lamakaan is best on an evening with an event. Check its calendar, then go.",
  },
  {
    id: "two-biryani",
    time: "weekday",
    placeId: "hotel-shadab",
    title: "Today was a two-biryani kind of day",
    body: "We'd start with one. Hotel Shadab, mutton biryani, dinner time.",
  },
  {
    id: "kitchen-closed",
    time: "weekday",
    path: "/explore",
    title: "Breaking: the cook is tired 📰",
    body: "The cook is you. Sources suggest eating out.",
  },
  {
    id: "just-coffee",
    time: "weekday",
    placeId: "heart-cup-coffee",
    title: '"Just one coffee" and other famous last words',
    body: "Heart Cup Coffee has cold brew, pizza and nachos. One coffee was never going to happen.",
  },
  {
    id: "sweet-tooth-vote",
    time: "weekday",
    path: "/explore?vibe=desserts",
    title: "Your sweet tooth called a vote. It won 🍰",
    body: "It was the only voter. Here are the dessert spots.",
  },

  // Weekend mornings
  {
    id: "sofa-alone",
    time: "weekend",
    path: "/explore",
    title: "Your sofa can manage one day alone 🛋️",
    body: "It's the weekend. Pick a spot before it notices.",
  },
  {
    id: "early-charminar",
    time: "saturday",
    placeId: "nimrah-cafe",
    title: "Charminar without the crowd exists",
    body: "It's just early. Set an alarm for tomorrow: Nimrah Cafe, Irani chai, tie biscuits.",
  },
  {
    id: "lake-sunset",
    time: "weekend",
    placeId: "eat-street",
    title: "The lake has a sunset planned today 🌅",
    body: "Bring an appetite for chaat. Eat Street, then a walk along the water.",
  },
  {
    id: "early-biryani",
    time: "weekend",
    placeId: "bawarchi",
    title: "Biryani before everyone else wakes up 🏃",
    body: "Early lunch is the best time at Bawarchi. It's that time soon. We're just saying.",
  },
  {
    id: "croissant-plans",
    time: "weekend",
    placeId: "concu",
    title: "Croissant first, plans later 🥐",
    body: "Conçu is best in the late afternoon. Check the pastry counter before the menu.",
  },
  {
    id: "weekend-question",
    time: "saturday",
    path: "/explore",
    title: "On Monday they'll ask about your weekend",
    body: "\"I slept\" was last week's answer. Here's some material.",
  },
  {
    id: "dosa-alarm",
    time: "saturday",
    placeId: "taj-mahal-hotel",
    title: "Tomorrow's breakfast would like a word 🍽️",
    body: "Masala dosa, idli sambar, filter coffee. Taj Mahal Hotel, Abids. All vegetarian.",
  },
  {
    id: "good-photo",
    time: "weekend",
    path: "/explore?vibe=aesthetic",
    title: "Your camera roll is mostly screenshots 📸",
    body: "Give it something nicer. These spots look as good as the food.",
  },
  {
    id: "biscuit-gift",
    time: "weekend",
    placeId: "karachi-bakery",
    title: "Visiting someone? Don't go empty-handed 🎁",
    body: "Fruit biscuits from Karachi Bakery. Buy two boxes. We both know what happens to the first.",
  },
  {
    id: "history-lunch",
    time: "weekend",
    placeId: "paradise-secunderabad",
    title: "A history lesson, but with biryani 📜",
    body: "Paradise in Secunderabad, the branch to choose for the history. Lunch is the best time.",
  },
  {
    id: "old-city-food",
    time: "weekend",
    path: "/explore?vibe=heritage",
    title: "Some recipes are older than your group chat",
    body: "Heritage spots that have seen a lot of weekends. Give them this one.",
  },
  {
    id: "biscuit-run",
    time: "saturday",
    placeId: "subhan-bakery",
    title: "A biscuit run still counts as a run 🏃",
    body: "Subhan Bakery, Nampally. Mornings are best, so put it down for tomorrow.",
  },
  {
    id: "group-of-six",
    time: "weekend",
    path: "/explore",
    title: "Six people. One plan. Zero decisions.",
    body: 'Send the group one spot instead of asking "where?" It works. Mostly.',
  },
  {
    id: "slow-coffee",
    time: "weekend",
    placeId: "true-black",
    title: "A coffee that takes its time, like your Sunday self",
    body: "Pour-over at True Black. Ask what's fresh on filter.",
  },
  {
    id: "leafy-table",
    time: "weekend",
    placeId: "autumn-leaf",
    title: "You're due some sunlight 🌿",
    body: "So is your phone. Autumn Leaf Cafe has shaded outdoor tables for you both.",
  },
  {
    id: "garden-race",
    time: "weekend",
    placeId: "roastery-coffee-house",
    title: "The garden tables have no idea you're coming 🪴",
    body: "They go first at weekends at Roastery Coffee House. Cranberry coffee if you win, and if you don't.",
  },

  // Any day
  {
    id: "group-chat",
    time: "any",
    path: "/explore",
    title: '"Let\'s go somewhere" 💬',
    body: "Said in every group chat. Planned in none. Here's a list, just send one.",
  },
  {
    id: "saved-reel",
    time: "any",
    path: "/explore?modal=add-spot",
    title: "That Reel you saved? It misses you",
    body: "Put the spot on your map before 200 more Reels bury it.",
  },
  {
    id: "kahin-chalte",
    time: "any",
    path: "/map",
    title: "Kahin chalte hain. Kahan? 🤷",
    body: "That second question is the only reason we exist.",
  },
  {
    id: "usual-place",
    time: "any",
    path: "/explore",
    title: "The usual place says you can see other places 🤝",
    body: "It's not jealous. Try one new spot, then go back and tell it everything.",
  },
]
