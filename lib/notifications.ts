import { createBrowserStore } from "./browser-store"
import {
  ALL_NOTIFICATIONS,
  type NotificationChoices,
} from "./notification-choices"

// Turns this browser's notifications on and off. The choices are kept here and
// on the server, which needs them to know what to send. Change them only with
// the functions in this file. Read them with `useNotifications()`.

// Public by design: browsers need it to check that a notification is from us
const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

interface SavedNotifications {
  isOn: boolean
  choices: NotificationChoices
}

function isSavedNotifications(data: unknown): data is SavedNotifications {
  if (typeof data !== "object" || data === null) return false
  const { isOn, choices } = data as Partial<SavedNotifications>
  return (
    typeof isOn === "boolean" &&
    typeof choices === "object" &&
    choices !== null &&
    Object.keys(ALL_NOTIFICATIONS).every(
      (key) =>
        typeof choices[key as keyof NotificationChoices] === "boolean" ||
        // Saved before nudges existed
        (key === "nudges" && choices.nudges === undefined)
    )
  )
}

export const notificationsStore = createBrowserStore<SavedNotifications>(
  "dropspot-notifications",
  { isOn: false, choices: ALL_NOTIFICATIONS },
  isSavedNotifications
)

export type NotificationStatus =
  | "on"
  | "off"
  /** The person said no, so only the browser's settings can allow it again */
  | "blocked"
  /** iPhones allow notifications only for apps on the Home Screen */
  | "needs-install"
  | "unsupported"

export function getNotificationStatus(): NotificationStatus {
  const hasPush =
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  if (!PUBLIC_KEY) return "unsupported"
  if (!hasPush) return isAppleMobile() ? "needs-install" : "unsupported"
  if (Notification.permission === "denied") return "blocked"
  return notificationsStore.get().isOn && Notification.permission === "granted"
    ? "on"
    : "off"
}

/** iPads say they're Macs, but no Mac has a touch screen. */
export function isAppleMobile() {
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  )
}

async function getSubscription() {
  await navigator.serviceWorker.register("/sw.js")
  const { pushManager } = await navigator.serviceWorker.ready
  return (
    (await pushManager.getSubscription()) ??
    pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: PUBLIC_KEY,
    })
  )
}

async function callServer(method: "POST" | "DELETE", body: object) {
  const reply = await fetch("/api/push-device", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!reply.ok) throw new Error(`Device request failed: ${reply.status}`)
}

async function sendDevice(choices: NotificationChoices, isNew = false) {
  const subscription = await getSubscription()
  await callServer("POST", { ...subscription.toJSON(), choices, isNew })
}

/**
 * Asks the browser's permission, then saves this device. Call it only after
 * someone taps a button. Throws when the device couldn't be saved.
 */
export async function turnOnNotifications() {
  const permission = await Notification.requestPermission()
  // They agree to all kinds now, so one missing from older choices is on
  const choices = { ...ALL_NOTIFICATIONS, ...notificationsStore.get().choices }
  if (permission === "granted") await sendDevice(choices, true)
  // Also after a "no", so the page shows what to do about it
  notificationsStore.set({ isOn: permission === "granted", choices })
}

export async function turnOffNotifications() {
  const { isOn, choices } = notificationsStore.get()
  if (!isOn) return
  notificationsStore.set({ isOn: false, choices })

  const registration = await navigator.serviceWorker.getRegistration()
  const subscription = await registration?.pushManager.getSubscription()
  if (!subscription) return
  // From here the browser refuses our messages, even if the next line fails
  await subscription.unsubscribe()
  await callServer("DELETE", { endpoint: subscription.endpoint })
}

/** Throws when they couldn't be saved. The old choices are then kept. */
export async function saveNotificationChoices(choices: NotificationChoices) {
  const previous = notificationsStore.get()
  notificationsStore.set({ ...previous, choices })
  try {
    await sendDevice(choices)
  } catch (error) {
    notificationsStore.set(previous)
    throw error
  }
}

/**
 * Tells the server who is using this device now, and renews an address the
 * browser has dropped. Does nothing unless notifications are on.
 */
export async function refreshNotificationDevice() {
  if (getNotificationStatus() !== "on") return
  await sendDevice(notificationsStore.get().choices)
}
