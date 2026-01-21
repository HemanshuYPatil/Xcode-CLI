import { NextResponse } from "next/server"
import { getConvexClient, convexApi } from "@/lib/convex-server"

type Params = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Params) {
  try {
    const { id: projectId } = await params
    const client = getConvexClient()
    const project = await client.query(convexApi.ui.getProject, { projectId })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const frames = await client.query(convexApi.ui.getProjectFrames, { projectId })
    const totalFrames = frames.length
    const readyFrames = frames.filter((frame) => !frame.isLoading).length
    const loadingFrames = frames.filter((frame) => frame.isLoading).length

    return NextResponse.json({
      projectId,
      status: project.status,
      frameCount: totalFrames,
      readyFrames,
      loadingFrames,
    })
  } catch (error) {
    console.error("UI status request failed", error)
    return NextResponse.json({ error: "Failed to fetch status" }, { status: 500 })
  }
}
