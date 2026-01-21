import { ConvexHttpClient } from "convex/browser"
import { anyApi } from "convex/server"

export const convexUrl = process.env.CONVEX_URL ?? process.env.NEXT_PUBLIC_CONVEX_URL

export const getConvexClient = () => {
  if (!convexUrl) {
    throw new Error("CONVEX_URL or NEXT_PUBLIC_CONVEX_URL is not set")
  }
  return new ConvexHttpClient(convexUrl)
}

export const convexApi = anyApi
