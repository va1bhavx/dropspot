import { readFile } from "node:fs/promises"
import path from "node:path"

export const dynamic = "force-static"

export async function GET() {
  const workerPath = path.join(
    process.cwd(),
    "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs"
  )
  return new Response(await readFile(workerPath, "utf8"), {
    headers: { "Content-Type": "text/javascript; charset=utf-8" },
  })
}
