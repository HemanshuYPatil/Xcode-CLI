import z from "zod"
import { Tool } from "./tool"

const parameters = z.object({
  prompt: z.string().min(1).describe("User prompt for UI frame generation"),
  steps: z.array(z.string()).optional().describe("Optional dynamic steps for the UI generation todo list"),
  baseUrl: z
    .string()
    .optional()
    .describe("Base URL for the xcode-web app (defaults to XCODE_WEB_URL or http://localhost:3000)"),
})

type StatusResponse = {
  status?: string
  frameCount?: number
  readyFrames?: number
  loadingFrames?: number
  projectId?: string
  error?: string
}

type UiGenerateMetadata = {
  status: string
  projectId?: string
  editorUrl?: string
  currentStep?: string
  steps?: { id: string; title: string; status: string }[]
  frameCount?: number
  readyFrames?: number
  loadingFrames?: number
  elapsedMs?: number
}

export const UiGenerateTool = Tool.define<typeof parameters, UiGenerateMetadata>("ui_generate", {
  description:
    "Generate UI frames using the xcode-web Inngest pipeline, wait for completion, and return the editor URL.",
  parameters,
  async execute(args, ctx) {
    const baseUrl =
      args.baseUrl?.replace(/\/+$/, "") ||
      process.env.XCODE_WEB_URL?.replace(/\/+$/, "") ||
      "http://localhost:3000"

    const fallbackSteps = ["Send generation request", "Generate frames in background", "Return editor link"]
    const stepTitles = (args.steps ?? []).filter(Boolean)
    const resolvedTitles = stepTitles.length >= 3 ? stepTitles.slice(0, 6) : fallbackSteps
    const steps = resolvedTitles.map((title, index) => ({
      id: `step-${index + 1}`,
      title,
      status: index === 0 ? "in_progress" : "pending",
    }))

    const publishSteps = (current: string, status: string, extra?: Record<string, unknown>) => {
      ctx.metadata({
        title: "UI generation",
        metadata: {
          status,
          currentStep: current,
          steps,
          ...extra,
        },
      })
    }

    publishSteps("Send generation request", "starting", { baseUrl })

    const createRes = await fetch(`${baseUrl}/api/ui/generate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt: args.prompt }),
    })

    if (!createRes.ok) {
      const text = await createRes.text()
      throw new Error(`UI generation request failed (${createRes.status}): ${text}`)
    }

    const createJson = (await createRes.json()) as { projectId: string; editorUrl?: string }
    const projectId = createJson.projectId
    const editorUrl = createJson.editorUrl ?? `${baseUrl}/ui-editor/${projectId}`

    steps[0].status = "completed"
    if (steps.length > 1) {
      steps[1].status = "in_progress"
    }
    publishSteps(resolvedTitles[1] ?? "Generate frames in background", "generating", { projectId, editorUrl })

    let status = "generating"
    const start = Date.now()

    while (!ctx.abort.aborted) {
      const statusRes = await fetch(`${baseUrl}/api/ui/status/${projectId}`)
      if (statusRes.ok) {
        const statusJson = (await statusRes.json()) as StatusResponse
        status = statusJson.status ?? status
        const totalFrames = statusJson.frameCount ?? 0
        const readyFrames = statusJson.readyFrames ?? 0
        if (totalFrames > 0 && steps.length > 1) {
          steps[1].title = `${resolvedTitles[1]} (${readyFrames}/${totalFrames})`
        }

        publishSteps(resolvedTitles[1] ?? "Generate frames in background", status, {
          frameCount: totalFrames,
          readyFrames,
          loadingFrames: statusJson.loadingFrames ?? 0,
          elapsedMs: Date.now() - start,
          projectId,
          editorUrl,
        })

        if (status === "completed") {
          if (steps.length > 1) {
            steps[1].status = "completed"
          }
          steps[steps.length - 1].status = "in_progress"
          break
        }
        if (status === "failed") {
          if (steps.length > 1) {
            steps[1].status = "failed"
          }
          const error = statusJson.error ? ` (${statusJson.error})` : ""
          return {
            title: "UI generation failed",
            metadata: { status, projectId },
            output: `UI generation failed${error}.`,
          }
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 1500))
    }

    steps[steps.length - 1].status = "completed"
    publishSteps(resolvedTitles[resolvedTitles.length - 1] ?? "Return editor link", "completed", {
      projectId,
      editorUrl,
    })

    return {
      title: "UI frames generated",
      metadata: { status: "completed", projectId, editorUrl },
      output: editorUrl,
    }
  },
})
