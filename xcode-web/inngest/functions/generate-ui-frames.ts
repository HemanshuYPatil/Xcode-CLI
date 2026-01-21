import { inngest } from "../client"
import { getConvexClient, convexApi } from "@/lib/convex-server"

type ScreenPlan = {
  id: string
  title: string
  description: string
}

const buildScreens = (prompt: string): ScreenPlan[] => {
  const trimmed = prompt.trim()
  const shortPrompt = trimmed.length > 0 ? trimmed : "Product experience"
  return [
    {
      id: "overview",
      title: "Overview",
      description: `Primary dashboard for ${shortPrompt}`,
    },
    {
      id: "details",
      title: "Details",
      description: `Deep dive on ${shortPrompt}`,
    },
    {
      id: "settings",
      title: "Settings",
      description: `Preferences and controls for ${shortPrompt}`,
    },
  ]
}

const buildFrameHtml = (prompt: string, screen: ScreenPlan) => {
  const safePrompt = prompt.trim() || "AI-generated UI"
  return `
<div style="min-height:100vh;background:#0c0c0e;color:#f5f5f7;font-family:'Berkeley Mono','IBM Plex Mono',ui-monospace,monospace;padding:28px;">
  <div style="max-width:420px;margin:0 auto;display:flex;flex-direction:column;gap:20px;">
    <div style="display:flex;flex-direction:column;gap:6px;">
      <span style="font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:#a1a1a6;">${screen.title}</span>
      <h1 style="margin:0;font-size:24px;line-height:1.2;">${safePrompt}</h1>
      <p style="margin:0;color:#c7c7cc;font-size:13px;">${screen.description}</p>
    </div>
    <div style="display:grid;gap:12px;">
      <div style="padding:16px;border-radius:12px;background:#161618;border:1px solid #2c2c2e;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;color:#a1a1a6;">Active flow</span>
          <span style="font-size:12px;color:#30d158;">Live</span>
        </div>
        <div style="margin-top:10px;font-size:14px;color:#f5f5f7;">${screen.title} summary and key metrics</div>
      </div>
      <div style="padding:16px;border-radius:12px;background:#1c1c1f;border:1px solid #2c2c2e;">
        <div style="font-size:12px;color:#a1a1a6;margin-bottom:8px;">Highlights</div>
        <ul style="margin:0;padding-left:18px;color:#c7c7cc;font-size:13px;display:grid;gap:6px;">
          <li>Context-aware actions for ${safePrompt}</li>
          <li>Focused next steps and progress</li>
          <li>Compact cards with status</li>
        </ul>
      </div>
      <div style="display:flex;gap:10px;">
        <button style="flex:1;padding:12px 14px;border-radius:10px;border:1px solid #2c2c2e;background:#0f0f11;color:#f5f5f7;">Primary action</button>
        <button style="flex:1;padding:12px 14px;border-radius:10px;border:1px solid #2c2c2e;background:#161618;color:#c7c7cc;">Secondary</button>
      </div>
    </div>
  </div>
</div>
  `.trim()
}

export const generateUiFrames = inngest.createFunction(
  { id: "generate-ui-frames" },
  { event: "ui/generate.screens" },
  async ({ event, step }) => {
    const { projectId, prompt } = event.data as { projectId: string; prompt: string }
    const client = getConvexClient()
    const screens = buildScreens(prompt)
    try {
      await step.run("queue-project", async () => {
        await client.mutation(convexApi.ui.upsertProject, {
          projectId,
          prompt,
          status: "generating",
          frameCount: screens.length,
        })
      })

      await step.run("seed-loading-frames", async () => {
        await Promise.all(
          screens.map((screen, index) =>
            client.mutation(convexApi.ui.upsertFrame, {
              projectId,
              frameId: `${projectId}:${screen.id}`,
              title: screen.title,
              htmlContent: "",
              order: index,
              isLoading: true,
            }),
          ),
        )
      })

      for (let i = 0; i < screens.length; i++) {
        const screen = screens[i]
        const htmlContent = buildFrameHtml(prompt, screen)
        await step.run(`render-frame-${screen.id}`, async () => {
          await client.mutation(convexApi.ui.upsertFrame, {
            projectId,
            frameId: `${projectId}:${screen.id}`,
            title: screen.title,
            htmlContent,
            order: i,
            isLoading: false,
          })
        })
      }

      await step.run("complete-project", async () => {
        await client.mutation(convexApi.ui.upsertProject, {
          projectId,
          prompt,
          status: "completed",
          frameCount: screens.length,
        })
      })

      return { projectId, frameCount: screens.length }
    } catch (error) {
      await client.mutation(convexApi.ui.upsertProject, {
        projectId,
        prompt,
        status: "failed",
        frameCount: screens.length,
      })
      throw error
    }
  },
)
