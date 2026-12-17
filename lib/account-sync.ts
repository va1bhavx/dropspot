import { toast } from "sonner"
import {
  clearLocalData,
  getLocalData,
  setLocalData,
  type AccountData,
} from "./local-data"
import type { AccountChange } from "./server/account-changes"

// Keeps this browser and the account the same.
//
// The page changes at once, then the change is sent. Changes go one at a time,
// and the server always replies with everything the account has. We show that
// reply once nothing newer is waiting, so the screen never jumps backwards.

/** Whose data this browser holds. Empty means it belongs to a guest. */
const OWNER_KEY = "dropspot-data-owner"

let userId: string | null = null
/** What the account had when it last replied. Null until the first reply. */
let accountData: AccountData | null = null
let waitingCount = 0
let queue = Promise.resolve()

class LoggedOutError extends Error {}

// Read every time, because another tab may have changed it
function getOwner() {
  try {
    return localStorage.getItem(OWNER_KEY)
  } catch {
    return null
  }
}

function setOwner(owner: string | null) {
  try {
    if (owner) localStorage.setItem(OWNER_KEY, owner)
    else localStorage.removeItem(OWNER_KEY)
  } catch {
    // The browser blocks storage, so it keeps no data to own either
  }
}

async function callServer(change?: AccountChange): Promise<AccountData> {
  const response = await fetch(
    "/api/account",
    change
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(change),
          // Lets a change finish when the page is closed straight after it
          keepalive: true,
        }
      : { cache: "no-store" }
  )
  if (response.status === 401) throw new LoggedOutError()
  if (!response.ok)
    throw new Error(`Account request failed: ${response.status}`)
  return response.json()
}

/** The first request: adds a guest's data to the account, or loads the account. */
function connect() {
  const isGuestData = getOwner() === null
  return callServer(
    isGuestData ? { type: "add-guest-data", ...getLocalData() } : undefined
  )
}

/** Removes the account's data from this browser. A guest's data stays. */
function leaveAccount() {
  userId = null
  accountData = null
  if (getOwner() === null) return
  clearLocalData()
  setOwner(null)
}

function handleFailure(error: unknown, isChange: boolean) {
  if (error instanceof LoggedOutError) {
    leaveAccount()
    toast.error("You've been logged out. Please log in again.")
  } else if (getOwner() === null) {
    toast.error(
      "We couldn't reach your account. Your spots are safe on this device."
    )
  } else if (isChange) {
    if (accountData && waitingCount === 1) setLocalData(accountData)
    toast.error(
      "That change wasn't saved. Check your connection and try again."
    )
  }
}

function addToQueue(change?: AccountChange) {
  const startedFor = userId
  waitingCount += 1

  queue = queue.then(async () => {
    try {
      if (startedFor !== userId) return
      let reply = accountData ?? (await connect())
      if (startedFor !== userId) return
      accountData = reply
      // From here on the data is in the account, so it's no longer a guest's
      setOwner(userId)

      if (change) {
        reply = await callServer(change)
        if (startedFor !== userId) return
        accountData = reply
      }
      if (waitingCount === 1) setLocalData(reply)
    } catch (error) {
      if (startedFor === userId) handleFailure(error, Boolean(change))
    } finally {
      waitingCount -= 1
    }
  })
}

/** Sends a change to the account. For a guest, it does nothing. */
export function saveToAccount(change: AccountChange) {
  // Just after the page opens, we may not have heard who is logged in yet
  userId ??= getOwner()
  if (userId) addToQueue(change)
}

/** Call this when someone logs in (their id) or is logged out (null). */
export function setAccount(newUserId: string | null) {
  if (newUserId !== null && newUserId === userId) return

  const owner = getOwner()
  if (owner !== null && owner !== newUserId) leaveAccount()

  userId = newUserId
  accountData = null
  if (userId) addToQueue()
}
