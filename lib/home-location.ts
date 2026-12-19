import { saveToAccount } from "./account-sync"
import { roundToAbout100m, type Coordinates } from "./distance"
import { setDistanceFrom } from "./distance-from"
import { homeStore } from "./local-data"

/** Saves home on this device and, when logged in, to the account. */
export function setHome(position: Coordinates) {
  const home = roundToAbout100m(position)
  homeStore.set(home)
  saveToAccount({ type: "set-home", home })
  setDistanceFrom("home")
}

export function removeHome() {
  homeStore.set(null)
  saveToAccount({ type: "set-home", home: null })
}
