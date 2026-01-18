import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js"

type ErrorToolArgs = {
  query?: string
  maxResults?: number
  includeStackOverflow?: boolean
  includeGithubIssues?: boolean
  includeGithubRepos?: boolean
}

const TOOL = {
  name: "research",
  description:
    "Search Stack Overflow and GitHub issues/repos for a specific error and return relevant links and context.",
  inputSchema: {
    type: "object",
    additionalProperties: false,
    properties: {
      query: { type: "string", description: "Error message or problem description." },
      maxResults: { type: "integer", minimum: 1, maximum: 10, default: 5 },
      includeStackOverflow: { type: "boolean", default: true },
      includeGithubIssues: { type: "boolean", default: true },
      includeGithubRepos: { type: "boolean", default: true },
    },
    required: ["query"],
  },
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function boolOrDefault(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback
}

function stripHtml(input: string) {
  return input.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
}

function truncate(input: string, limit: number) {
  if (input.length <= limit) return input
  return input.slice(0, limit - 3).trimEnd() + "..."
}

async function fetchJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const response = await fetch(url, { headers })
  if (!response.ok) {
    const body = await response.text().catch(() => "")
    throw new Error(`Request failed (${response.status}): ${body || response.statusText}`)
  }
  return (await response.json()) as T
}

async function searchStackOverflow(query: string, maxResults: number) {
  const params = new URLSearchParams({
    order: "desc",
    sort: "relevance",
    q: query,
    site: "stackoverflow",
    filter: "withbody",
    pagesize: String(maxResults),
  })
  const apiKey = process.env.STACKEXCHANGE_KEY
  if (apiKey) params.set("key", apiKey)
  const url = `https://api.stackexchange.com/2.3/search/advanced?${params.toString()}`

  const data = await fetchJson<{
    items: Array<{ title: string; link: string; score: number; body?: string }>
  }>(url)

  if (!data.items?.length) return "No Stack Overflow results."

  const lines = data.items.map((item, index) => {
    const body = item.body ? truncate(stripHtml(item.body), 220) : ""
    return `${index + 1}. ${item.title} (score: ${item.score})\n${item.link}\n${body}`
  })
  return lines.join("\n\n")
}

async function searchGithubIssues(query: string, maxResults: number) {
  const params = new URLSearchParams({
    q: `${query} is:issue`,
    per_page: String(maxResults),
  })
  const url = `https://api.github.com/search/issues?${params.toString()}`
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
  }
  const token = process.env.GITHUB_TOKEN
  if (token) headers.authorization = `Bearer ${token}`

  const data = await fetchJson<{
    items: Array<{ title: string; html_url: string; body?: string }>
  }>(url, headers)

  if (!data.items?.length) return "No GitHub issues found."

  const lines = data.items.map((item, index) => {
    const body = item.body ? truncate(stripHtml(item.body), 220) : ""
    return `${index + 1}. ${item.title}\n${item.html_url}\n${body}`
  })
  return lines.join("\n\n")
}

async function searchGithubRepos(query: string, maxResults: number) {
  const params = new URLSearchParams({
    q: query,
    per_page: String(maxResults),
  })
  const url = `https://api.github.com/search/repositories?${params.toString()}`
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
  }
  const token = process.env.GITHUB_TOKEN
  if (token) headers.authorization = `Bearer ${token}`

  const data = await fetchJson<{
    items: Array<{ full_name: string; html_url: string; description?: string; stargazers_count: number }>
  }>(url, headers)

  if (!data.items?.length) return "No GitHub repositories found."

  const lines = data.items.map((item, index) => {
    const desc = item.description ? truncate(stripHtml(item.description), 220) : ""
    return `${index + 1}. ${item.full_name} (stars: ${item.stargazers_count})\n${item.html_url}\n${desc}`
  })
  return lines.join("\n\n")
}

export async function startErrorMcpServer() {
  const server = new Server(
    { name: "xcode-error-mcp", version: "0.1.0" },
    { capabilities: { tools: {} } },
  )

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [TOOL],
  }))

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name !== TOOL.name) {
      throw new Error(`Unknown tool: ${request.params.name}`)
    }

    const args = (request.params.arguments ?? {}) as ErrorToolArgs
    const query = typeof args.query === "string" ? args.query.trim() : ""
    if (!query) {
      throw new Error("Missing required field: query")
    }

    const maxResults = clamp(typeof args.maxResults === "number" ? args.maxResults : 5, 1, 10)
    const includeStackOverflow = boolOrDefault(args.includeStackOverflow, true)
    const includeGithubIssues = boolOrDefault(args.includeGithubIssues, true)
    const includeGithubRepos = boolOrDefault(args.includeGithubRepos, true)

    const sections: string[] = []

    if (includeStackOverflow) {
      const text = await searchStackOverflow(query, maxResults).catch((err) => `Stack Overflow error: ${err}`)
      sections.push(`Stack Overflow\n${text}`)
    }

    if (includeGithubIssues) {
      const text = await searchGithubIssues(query, maxResults).catch((err) => `GitHub issues error: ${err}`)
      sections.push(`GitHub Issues\n${text}`)
    }

    if (includeGithubRepos) {
      const text = await searchGithubRepos(query, maxResults).catch((err) => `GitHub repos error: ${err}`)
      sections.push(`GitHub Repositories\n${text}`)
    }

    if (sections.length === 0) {
      sections.push("No sources enabled.")
    }

    return {
      content: [
        {
          type: "text",
          text: sections.join("\n\n"),
        },
      ],
    }
  })

  const transport = new StdioServerTransport()
  await server.connect(transport)
}
