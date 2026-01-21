import { NextResponse } from "next/server"
import { randomUUID } from "crypto"
import { inngest } from "@/inngest/client"
import { getConvexClient, convexApi } from "@/lib/convex-server"

export async function POST(request: Request) {
  try {
    const { prompt } = (await request.json()) as { prompt?: string }
    if (!prompt || !prompt.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    const projectId = randomUUID()
    const client = getConvexClient()

    await client.mutation(convexApi.ui.upsertProject, {
      projectId,
      prompt,
      status: "queued",
      frameCount: 0,
    })

    await inngest.send({
      name: "ui/generate.screens",
      data: { projectId, prompt },
    })

    const origin = request.headers.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    return NextResponse.json({
      projectId,
      editorUrl: `${origin.replace(/\/+$/, "")}/ui-editor/${projectId}`,
    })
  } catch (error) {
    console.error("UI generation request failed", error)
    return NextResponse.json({ error: "Failed to start UI generation" }, { status: 500 })
  }
}
