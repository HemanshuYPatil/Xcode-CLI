import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js"
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js"
import * as z from "zod/v4"

const PORT = Number(process.env.PORT || 3000)
const BRAVE_API_KEY = process.env.BRAVE_API_KEY
const TAVILY_API_KEY = process.env.TAVILY_API_KEY

function createServer() {
  const server = new McpServer(
    {
      name: "web-search",
      version: "0.1.0",
    },
    { capabilities: { logging: {} } },
  )

  server.registerTool(
    "web_search",
    {
      description: "Search the web and return a short list of results.",
      inputSchema: {
        query: z.string().min(1).describe("Search query"),
        count: z.number().int().min(1).max(10).default(5).describe("Number of results to return"),
        country: z.string().optional().describe("Two-letter country code, e.g. US"),
        language: z.string().optional().describe("Two-letter language code, e.g. en"),
        provider: z
          .enum(["brave", "tavily"])
          .optional()
          .describe("Search provider to use (defaults to the first configured)"),
      },
    },
    async ({ query, count, country, language, provider }, extra) => {
      const log = async (level, data) => {
        if (!extra?.sessionId) return
        try {
          await server.sendLoggingMessage({ level, data }, extra.sessionId)
        } catch {
          // Ignore logging errors
        }
      }

      const startedAt = Date.now()
      const selectedProvider = provider || (BRAVE_API_KEY ? "brave" : TAVILY_API_KEY ? "tavily" : undefined)
      const process = [
        { step: "select_provider", provider: selectedProvider ?? null },
        { step: "prepare_request", query, count, country: country ?? null, language: language ?? null },
      ]

      await log("info", `web_search start: provider=${selectedProvider ?? "none"} query="${query}"`)

      if (!selectedProvider) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  provider: null,
                  query,
                  error: "Missing BRAVE_API_KEY or TAVILY_API_KEY. Set at least one in the server environment.",
                  process,
                },
                null,
                2,
              ),
            },
          ],
        }
      }

      if (selectedProvider === "brave") {
        if (!BRAVE_API_KEY) {
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    provider: "brave",
                    query,
                    error: "BRAVE_API_KEY is not set. Configure it or use provider=tavily.",
                    process,
                  },
                  null,
                  2,
                ),
              },
            ],
          }
        }

        const params = new URLSearchParams({ q: query, count: String(count) })
        if (country) params.set("country", country)
        if (language) params.set("search_lang", language)

        process.push({ step: "request", provider: "brave", url: "https://api.search.brave.com/res/v1/web/search" })
        await log("info", "web_search requesting brave")

        const response = await fetch(`https://api.search.brave.com/res/v1/web/search?${params.toString()}`, {
          headers: {
            Accept: "application/json",
            "X-Subscription-Token": BRAVE_API_KEY,
          },
        })

        if (!response.ok) {
          const text = await response.text().catch(() => "")
          process.push({ step: "response_error", status: response.status })
          await log("error", `web_search brave failed: status=${response.status}`)
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    provider: "brave",
                    query,
                    error: `Search failed (${response.status}): ${text || response.statusText}`,
                    process,
                  },
                  null,
                  2,
                ),
              },
            ],
          }
        }

        const data = await response.json()
        const results = (data?.web?.results ?? []).slice(0, count).map((item) => ({
          title: item.title,
          url: item.url,
          snippet: item.description,
        }))
        const elapsedMs = Date.now() - startedAt
        process.push({ step: "response_ok", status: response.status, resultCount: results.length, elapsedMs })
        await log("info", `web_search brave ok: results=${results.length} elapsedMs=${elapsedMs}`)

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({ provider: "brave", query, results, process }, null, 2),
            },
          ],
        }
      }

      if (!TAVILY_API_KEY) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  provider: "tavily",
                  query,
                  error: "TAVILY_API_KEY is not set. Configure it or use provider=brave.",
                  process,
                },
                null,
                2,
              ),
            },
          ],
        }
      }

      process.push({ step: "request", provider: "tavily", url: "https://api.tavily.com/search" })
      await log("info", "web_search requesting tavily")

      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_key: TAVILY_API_KEY,
          query,
          max_results: count,
          country,
          language,
        }),
      })

      if (!response.ok) {
        const text = await response.text().catch(() => "")
        process.push({ step: "response_error", status: response.status })
        await log("error", `web_search tavily failed: status=${response.status}`)
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  provider: "tavily",
                  query,
                  error: `Search failed (${response.status}): ${text || response.statusText}`,
                  process,
                },
                null,
                2,
              ),
            },
          ],
        }
      }

      const data = await response.json()
      const results = (data?.results ?? []).slice(0, count).map((item) => ({
        title: item.title,
        url: item.url,
        snippet: item.content,
      }))
      const elapsedMs = Date.now() - startedAt
      process.push({ step: "response_ok", status: response.status, resultCount: results.length, elapsedMs })
      await log("info", `web_search tavily ok: results=${results.length} elapsedMs=${elapsedMs}`)

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ provider: "tavily", query, results, process }, null, 2),
          },
        ],
      }
    },
  )

  return server
}

const app = createMcpExpressApp()

app.get("/health", (_req, res) => {
  res.status(200).send("ok")
})

app.post("/mcp", async (req, res) => {
  const server = createServer()
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    })
    await server.connect(transport)
    await transport.handleRequest(req, res, req.body)
    res.on("close", () => {
      transport.close()
      server.close()
    })
  } catch (error) {
    console.error("Error handling MCP request:", error)
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error",
        },
        id: null,
      })
    }
  }
})

app.get("/mcp", (_req, res) => {
  res.writeHead(405).end(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code: -32000, message: "Method not allowed." },
      id: null,
    }),
  )
})

app.delete("/mcp", (_req, res) => {
  res.writeHead(405).end(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code: -32000, message: "Method not allowed." },
      id: null,
    }),
  )
})

app.listen(PORT, (error) => {
  if (error) {
    console.error("Failed to start server:", error)
    process.exit(1)
  }
  console.log(`MCP web search server listening on port ${PORT}`)
})

process.on("SIGINT", () => {
  process.exit(0)
})
