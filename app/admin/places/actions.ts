"use server"

import {
  PUBLISH_CHECKLIST,
  placeInputSchema,
  readPlaceForm,
} from "@/lib/place-input"
import { AdminError } from "@/lib/server/admin-access"
import {
  addToMustTry,
  changePlaceStatus,
  createPlace,
  updatePlace,
  type StatusChange,
} from "@/lib/server/admin-places"
import {
  searchLocations,
  type LocationResult,
} from "@/lib/server/location-search"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

export interface ActionResult {
  message?: string
  fieldErrors?: Partial<Record<string, string[]>>
}

/** Shows our own messages, and hides unexpected ones such as database errors. */
function toResult(error: unknown): ActionResult {
  if (error instanceof AdminError) return { message: error.message }
  console.error(error)
  return { message: "Something went wrong. Try again." }
}

/** The suggestion a new place is made from, if any. */
function readSuggestionId(formData: FormData) {
  const id = Number(formData.get("suggestionId"))
  return Number.isInteger(id) && id > 0 ? id : undefined
}

export async function savePlaceAction(
  placeId: string | null,
  formData: FormData
): Promise<ActionResult> {
  const input = placeInputSchema.safeParse(readPlaceForm(formData))
  if (!input.success) {
    return {
      message: "Check the highlighted fields.",
      fieldErrors: z.flattenError(input.error).fieldErrors,
    }
  }

  let id = placeId
  try {
    if (placeId) await updatePlace(placeId, input.data)
    else id = await createPlace(input.data, readSuggestionId(formData))
  } catch (error) {
    return toResult(error)
  }

  revalidatePath("/admin", "layout")
  if (!placeId) redirect(`/admin/places/${id}`)
  return {}
}

export async function changePlaceStatusAction(
  placeId: string,
  change: StatusChange,
  formData: FormData
): Promise<ActionResult> {
  const isChecklistDone = PUBLISH_CHECKLIST.every(
    ({ name }) => formData.get(name) === "on"
  )
  if (change === "publish" && !isChecklistDone) {
    return { message: "Tick every item on the checklist first." }
  }

  try {
    await changePlaceStatus(placeId, change)
  } catch (error) {
    return toResult(error)
  }
  revalidatePath("/admin", "layout")
  return {}
}

export async function addToMustTryAction(
  placeId: string,
  name: string
): Promise<ActionResult> {
  try {
    await addToMustTry(placeId, name)
  } catch (error) {
    return toResult(error)
  }
  revalidatePath("/admin", "layout")
  return {}
}

export async function searchLocationsAction(
  query: string,
  near: { lat: number; lng: number }
): Promise<{ results: LocationResult[]; message?: string }> {
  const text = query.trim().slice(0, 120)
  if (!text) return { results: [] }
  try {
    return { results: await searchLocations(text, near) }
  } catch (error) {
    return { results: [], ...toResult(error) }
  }
}
