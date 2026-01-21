import { serve } from "inngest/next"
import { inngest } from "@/inngest/client"
import { generateUiFrames } from "@/inngest/functions/generate-ui-frames"

const handler = serve({
  client: inngest,
  functions: [generateUiFrames],
})

export const GET = handler.GET
export const POST = handler.POST
export const PUT = async (request: Request) => {
  const text = await request.clone().text()
  if (!text.trim()) {
    return new Response(null, { status: 204 })
  }

  const forwarded = new Request(request.url, {
    method: request.method,
    headers: request.headers,
    body: text,
  })
  return handler.PUT(forwarded)
}
