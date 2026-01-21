import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

export const getProject = query({
  args: { projectId: v.string() },
  handler: async (ctx, { projectId }) => {
    return ctx.db
      .query("uiProjects")
      .withIndex("by_project", (q) => q.eq("projectId", projectId))
      .first()
  },
})

export const getProjectFrames = query({
  args: { projectId: v.string() },
  handler: async (ctx, { projectId }) => {
    return ctx.db
      .query("uiFrames")
      .withIndex("by_project", (q) => q.eq("projectId", projectId))
      .order("asc")
      .collect()
  },
})

export const upsertProject = mutation({
  args: {
    projectId: v.string(),
    prompt: v.string(),
    status: v.union(v.literal("queued"), v.literal("generating"), v.literal("completed"), v.literal("failed")),
    frameCount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("uiProjects")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .first()

    const now = Date.now()
    const payload = {
      projectId: args.projectId,
      prompt: args.prompt,
      status: args.status,
      frameCount: args.frameCount,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }

    if (!existing) {
      await ctx.db.insert("uiProjects", payload)
      return
    }

    await ctx.db.patch(existing._id, payload)
  },
})

export const upsertFrame = mutation({
  args: {
    projectId: v.string(),
    frameId: v.string(),
    title: v.string(),
    htmlContent: v.string(),
    order: v.number(),
    isLoading: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("uiFrames")
      .withIndex("by_frame", (q) => q.eq("frameId", args.frameId))
      .first()

    const now = Date.now()
    const payload = {
      projectId: args.projectId,
      frameId: args.frameId,
      title: args.title,
      htmlContent: args.htmlContent,
      order: args.order,
      isLoading: args.isLoading,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }

    if (!existing) {
      await ctx.db.insert("uiFrames", payload)
      return
    }

    await ctx.db.patch(existing._id, payload)
  },
})
