import z from "zod"
import { Tool } from "./tool"
import TurndownService from "turndown"
import DESCRIPTION from "./webfetch.txt"

const MAX_RESPONSE_SIZE = 5 * 1024 * 1024 // 5MB
const DEFAULT_TIMEOUT = 30 * 1000 // 30 seconds
const MAX_TIMEOUT = 120 * 1000 // 2 minutes
const STACKOVERFLOW_MAX_RESULTS = 8

const parameters = z.object({
  url: z.string().describe("The URL to fetch content from"),
  format: z
    .enum(["text", "markdown", "html"])
    .default("markdown")
    .describe("The format to return the content in (text, markdown, or html). Defaults to markdown."),
  timeout: z.number().describe("Optional timeout in seconds (max 120)").optional(),
})

type WebFetchMetadata = {
  source?: string
  questionId?: string
  url?: string
  format?: string
  timeout?: number
}

export const WebFetchTool = Tool.define<typeof parameters, WebFetchMetadata>("webfetch", {
  description: DESCRIPTION,
  parameters,
  async execute(params, ctx) {
    // Validate URL
    if (!params.url.startsWith("http://") && !params.url.startsWith("https://")) {
      throw new Error("URL must start with http:// or https://")
    }

    await ctx.ask({
      permission: "webfetch",
      patterns: [params.url],
      always: ["*"],
      metadata: {
        url: params.url,
        format: params.format,
        timeout: params.timeout,
      },
    })

    const timeout = Math.min((params.timeout ?? DEFAULT_TIMEOUT / 1000) * 1000, MAX_TIMEOUT)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    try {
      const url = new URL(params.url)
      const stackOverflowQuery = getStackOverflowQuery(url)
      if (stackOverflowQuery) {
        const results = await fetchStackOverflowResults(stackOverflowQuery, controller, ctx)
        return {
          output: formatStackOverflowResults(stackOverflowQuery, results),
          title: `Stack Overflow results for "${stackOverflowQuery}"`,
          metadata: { source: "stackexchange" },
        }
      }
      const stackOverflowQuestionId = getStackOverflowQuestionId(url)
      if (stackOverflowQuestionId) {
        const [question, answers] = await Promise.all([
          fetchStackOverflowQuestion(stackOverflowQuestionId, controller, ctx),
          fetchStackOverflowAnswers(stackOverflowQuestionId, controller, ctx),
        ])
        if (!question) {
          return {
            output: `No Stack Overflow question found for id ${stackOverflowQuestionId}.`,
            title: `Stack Overflow question ${stackOverflowQuestionId}`,
            metadata: { source: "stackexchange", questionId: stackOverflowQuestionId },
          }
        }
        return {
          output: formatStackOverflowQuestion(question, answers, params.format),
          title: question.title ?? `Stack Overflow question ${stackOverflowQuestionId}`,
          metadata: { source: "stackexchange", questionId: stackOverflowQuestionId },
        }
      }

      // Build Accept header based on requested format with q parameters for fallbacks
      let acceptHeader = "*/*"
      switch (params.format) {
        case "markdown":
          acceptHeader =
            "text/markdown;q=1.0, text/x-markdown;q=0.9, text/plain;q=0.8, text/html;q=0.7, */*;q=0.1"
          break
        case "text":
          acceptHeader = "text/plain;q=1.0, text/markdown;q=0.9, text/html;q=0.8, */*;q=0.1"
          break
        case "html":
          acceptHeader =
            "text/html;q=1.0, application/xhtml+xml;q=0.9, text/plain;q=0.8, text/markdown;q=0.7, */*;q=0.1"
          break
        default:
          acceptHeader =
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8"
      }

      const response = await fetch(params.url, {
        signal: AbortSignal.any([controller.signal, ctx.abort]),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: acceptHeader,
          "Accept-Language": "en-US,en;q=0.9",
        },
      })

      if (!response.ok) {
        throw new Error(`Request failed with status code: ${response.status}`)
      }

      // Check content length
      const contentLength = response.headers.get("content-length")
      if (contentLength && parseInt(contentLength) > MAX_RESPONSE_SIZE) {
        throw new Error("Response too large (exceeds 5MB limit)")
      }

      const arrayBuffer = await response.arrayBuffer()
      if (arrayBuffer.byteLength > MAX_RESPONSE_SIZE) {
        throw new Error("Response too large (exceeds 5MB limit)")
      }

      const content = new TextDecoder().decode(arrayBuffer)
      const contentType = response.headers.get("content-type") || ""

      const title = `${params.url} (${contentType})`

      // Handle content based on requested format and actual content type
      switch (params.format) {
        case "markdown":
          if (contentType.includes("text/html")) {
            const markdown = convertHTMLToMarkdown(content)
            return {
              output: markdown,
              title,
              metadata: {},
            }
          }
          return {
            output: content,
            title,
            metadata: {},
          }

        case "text":
          if (contentType.includes("text/html")) {
            const text = await extractTextFromHTML(content)
            return {
              output: text,
              title,
              metadata: {},
            }
          }
          return {
            output: content,
            title,
            metadata: {},
          }

        case "html":
          return {
            output: content,
            title,
            metadata: {},
          }

        default:
          return {
            output: content,
            title,
            metadata: {},
          }
      }
    } finally {
      clearTimeout(timeoutId)
    }
  },
})

type StackOverflowItem = {
  title?: string
  link?: string
  score?: number
  answer_count?: number
  is_answered?: boolean
  tags?: string[]
}

type StackOverflowQuestion = {
  title?: string
  link?: string
  score?: number
  answer_count?: number
  is_answered?: boolean
  body?: string
  accepted_answer_id?: number
  tags?: string[]
}

type StackOverflowAnswer = {
  answer_id?: number
  score?: number
  is_accepted?: boolean
  body?: string
}

function getStackOverflowQuery(url: URL): string | null {
  const host = url.hostname.toLowerCase()
  if (host !== "stackoverflow.com" && !host.endsWith(".stackoverflow.com")) return null
  if (!url.pathname.startsWith("/search")) return null
  const query = url.searchParams.get("q")?.trim()
  return query ? query : null
}

function getStackOverflowQuestionId(url: URL): string | null {
  const host = url.hostname.toLowerCase()
  if (host !== "stackoverflow.com" && !host.endsWith(".stackoverflow.com")) return null
  const match = url.pathname.match(/\/(questions|q)\/(\d+)/)
  return match?.[2] ?? null
}

async function fetchStackOverflowResults(
  query: string,
  controller: AbortController,
  ctx: { abort: AbortSignal },
): Promise<StackOverflowItem[]> {
  const params = new URLSearchParams({
    order: "desc",
    sort: "relevance",
    q: query,
    site: "stackoverflow",
    pagesize: String(STACKOVERFLOW_MAX_RESULTS),
  })
  const apiUrl = `https://api.stackexchange.com/2.3/search/advanced?${params.toString()}`
  const response = await fetch(apiUrl, {
    signal: AbortSignal.any([controller.signal, ctx.abort]),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Stack Exchange request failed with status code: ${response.status}`)
  }

  const data = (await response.json()) as { items?: StackOverflowItem[] }
  return data.items ?? []
}

async function fetchStackOverflowQuestion(
  id: string,
  controller: AbortController,
  ctx: { abort: AbortSignal },
): Promise<StackOverflowQuestion | null> {
  const params = new URLSearchParams({
    site: "stackoverflow",
    filter: "withbody",
  })
  const apiUrl = `https://api.stackexchange.com/2.3/questions/${id}?${params.toString()}`
  const response = await fetch(apiUrl, {
    signal: AbortSignal.any([controller.signal, ctx.abort]),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Stack Exchange request failed with status code: ${response.status}`)
  }

  const data = (await response.json()) as { items?: StackOverflowQuestion[] }
  return data.items?.[0] ?? null
}

async function fetchStackOverflowAnswers(
  id: string,
  controller: AbortController,
  ctx: { abort: AbortSignal },
): Promise<StackOverflowAnswer[]> {
  const params = new URLSearchParams({
    site: "stackoverflow",
    filter: "withbody",
    order: "desc",
    sort: "votes",
    pagesize: "3",
  })
  const apiUrl = `https://api.stackexchange.com/2.3/questions/${id}/answers?${params.toString()}`
  const response = await fetch(apiUrl, {
    signal: AbortSignal.any([controller.signal, ctx.abort]),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "application/json",
    },
  })

  if (!response.ok) {
    throw new Error(`Stack Exchange request failed with status code: ${response.status}`)
  }

  const data = (await response.json()) as { items?: StackOverflowAnswer[] }
  return data.items ?? []
}

function formatStackOverflowResults(query: string, items: StackOverflowItem[]): string {
  if (!items.length) {
    return `No Stack Overflow results found for "${query}".`
  }

  const lines = items.map((item) => {
    const title = item.title ?? "Untitled"
    const link = item.link ?? "https://stackoverflow.com"
    const score = typeof item.score === "number" ? item.score : 0
    const answers = typeof item.answer_count === "number" ? item.answer_count : 0
    const accepted = item.is_answered ? ", accepted" : ""
    const tags = item.tags?.length ? `, tags: ${item.tags.join(", ")}` : ""
    return `- [${title}](${link}) - score ${score}, answers ${answers}${accepted}${tags}`
  })

  return [`Search results for "${query}" on Stack Overflow:`, "", ...lines].join("\n")
}

function formatStackOverflowQuestion(
  question: StackOverflowQuestion,
  answers: StackOverflowAnswer[],
  format: "text" | "markdown" | "html",
): string {
  const title = question.title ?? "Stack Overflow question"
  const link = question.link ?? "https://stackoverflow.com"
  const score = typeof question.score === "number" ? question.score : 0
  const answerCount = typeof question.answer_count === "number" ? question.answer_count : 0
  const accepted = question.is_answered ? "accepted" : "unanswered"
  const tags = question.tags?.length ? `Tags: ${question.tags.join(", ")}` : ""

  const questionBody = formatStackOverflowBody(question.body ?? "", format)
  const header = [`# ${title}`, `${link}`, `Score: ${score} | Answers: ${answerCount} | ${accepted}`]
  if (tags) header.push(tags)

  const answerLines: string[] = []
  if (answers.length) {
    answerLines.push("", "## Top answers")
    for (const answer of answers) {
      const answerScore = typeof answer.score === "number" ? answer.score : 0
      const answerAccepted = answer.is_accepted ? "accepted" : "unaccepted"
      const answerBody = formatStackOverflowBody(answer.body ?? "", format)
      answerLines.push("", `### Score ${answerScore} (${answerAccepted})`, "", answerBody)
    }
  }

  return [...header, "", "## Question", "", questionBody, ...answerLines].join("\n")
}

function formatStackOverflowBody(body: string, format: "text" | "markdown" | "html"): string {
  if (!body) return "(no content)"
  if (format === "html") return body
  if (format === "text") return stripHtmlToText(body)
  return convertHTMLToMarkdown(body)
}

function stripHtmlToText(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}

async function extractTextFromHTML(html: string) {
  let text = ""
  let skipContent = false

  const rewriter = new HTMLRewriter()
    .on("script, style, noscript, iframe, object, embed", {
      element() {
        skipContent = true
      },
      text() {
        // Skip text content inside these elements
      },
    })
    .on("*", {
      element(element) {
        // Reset skip flag when entering other elements
        if (!["script", "style", "noscript", "iframe", "object", "embed"].includes(element.tagName)) {
          skipContent = false
        }
      },
      text(input) {
        if (!skipContent) {
          text += input.text
        }
      },
    })
    .transform(new Response(html))

  await rewriter.text()
  return text.trim()
}

function convertHTMLToMarkdown(html: string): string {
  const turndownService = new TurndownService({
    headingStyle: "atx",
    hr: "---",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
    emDelimiter: "*",
  })
  turndownService.remove(["script", "style", "meta", "link"])
  return turndownService.turndown(html)
}
