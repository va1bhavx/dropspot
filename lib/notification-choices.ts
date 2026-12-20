// Shared by the browser and the server.

/** The kinds of notifications one device wants. */
export interface NotificationChoices {
  newPlaces: boolean
  /** Messages the team writes */
  messages: boolean
  /**
   * Funny food ideas, from data/nudges.ts. Missing on devices that turned
   * notifications on before these existed, which means no.
   */
  nudges?: boolean
  /** A place they suggested is added, or their feedback moves */
  ownUpdates: boolean
  /** For the DropSpot team: something new to check */
  teamAlerts: boolean
}

export const ALL_NOTIFICATIONS: NotificationChoices = {
  newPlaces: true,
  messages: true,
  nudges: true,
  ownUpdates: true,
  teamAlerts: true,
}

/** Phones cut off longer text */
export const MESSAGE_LIMITS = { title: 60, body: 160 }
