import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  messages: defineTable({
    text: v.string(),
    createdAt: v.number(),
  }).index("by_created_at", ["createdAt"]),
  uiProjects: defineTable({
    projectId: v.string(),
    prompt: v.string(),
    status: v.union(v.literal("queued"), v.literal("generating"), v.literal("completed"), v.literal("failed")),
    frameCount: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_project", ["projectId"]),
  uiFrames: defineTable({
    projectId: v.string(),
    frameId: v.string(),
    title: v.string(),
    htmlContent: v.string(),
    order: v.number(),
    isLoading: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_project", ["projectId", "order"])
    .index("by_frame", ["frameId"]),
});
