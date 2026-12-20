import type { Nudge, NudgeTime } from "@/data/nudges"

// When nudges go out, in India's time. The timer itself is in vercel.json, so
// change both together. Vercel's free plan picks any minute within an hour.

const INDIA_OFFSET = 5.5 * 60 * 60 * 1000
const ONE_DAY = 24 * 60 * 60 * 1000

interface NudgeSlot {
  /** 0 is Sunday */
  days: number[]
  hours: string
  /** The latest it can go out, in hours after midnight */
  endsAt: number
}

const SLOTS: NudgeSlot[] = [
  { days: [3, 5], hours: "5:30 to 6:30 pm", endsAt: 18.5 },
  { days: [0, 6], hours: "10:30 to 11:30 am", endsAt: 11.5 },
]

export interface NudgeDay {
  /** "2026-12-23", in India */
  date: string
  hours: string
}

function getIndianTime(time: Date) {
  // Moved to India's clock, so the UTC functions read India's day and hour
  const clock = new Date(time.getTime() + INDIA_OFFSET)
  return {
    date: clock.toISOString().slice(0, 10),
    hour: clock.getUTCHours() + clock.getUTCMinutes() / 60,
  }
}

function getSlot(date: string) {
  const weekday = new Date(date).getUTCDay()
  return SLOTS.find((slot) => slot.days.includes(weekday))
}

/** Today, if nudges go out today. */
export function getNudgeDay(now: Date): NudgeDay | null {
  const { date } = getIndianTime(now)
  const slot = getSlot(date)
  return slot ? { date, hours: slot.hours } : null
}

/** The next day nudges go out. It's today until today's hour is over. */
export function getNextNudgeDay(now: Date): NudgeDay {
  const today = getNudgeDay(now)
  const { date, hour } = getIndianTime(now)
  if (today && hour < getSlot(date)!.endsAt) return today

  let next = now
  for (;;) {
    next = new Date(next.getTime() + ONE_DAY)
    const day = getNudgeDay(next)
    if (day) return day
  }
}

const MONTH_END_STARTS = 25

const FITS: Record<
  NudgeTime,
  (weekday: number, dayOfMonth: number) => boolean
> = {
  any: () => true,
  weekday: (weekday) => weekday >= 1 && weekday <= 5,
  friday: (weekday) => weekday === 5,
  weekend: (weekday) => weekday === 0 || weekday === 6,
  saturday: (weekday) => weekday === 6,
  "month-end": (_, dayOfMonth) => dayOfMonth >= MONTH_END_STARTS,
}

/** Whether a line suits a date such as "2026-12-23". */
export function doesNudgeFit(nudge: Nudge, date: string) {
  const day = new Date(date)
  return FITS[nudge.time](day.getUTCDay(), day.getUTCDate())
}
