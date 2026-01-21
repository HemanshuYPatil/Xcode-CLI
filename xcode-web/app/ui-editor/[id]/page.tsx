"use client"

import { useEffect, useMemo, useState } from "react"
import { useQuery } from "convex/react"
import { useParams } from "next/navigation"
import { api } from "@/convex/_generated/api"
import { Navbar } from "@/components/navbar"

export default function UiEditorPage() {
  const params = useParams()
  const projectId = typeof params?.id === "string" ? params.id : ""
  const queryArgs = projectId ? { projectId } : "skip"
  const project = useQuery(api.ui.getProject, queryArgs)
  const frames = useQuery(api.ui.getProjectFrames, queryArgs)
  const [activeFrameId, setActiveFrameId] = useState<string | null>(null)

  useEffect(() => {
    if (!activeFrameId && frames && frames.length > 0) {
      setActiveFrameId(frames[0].frameId)
    }
  }, [activeFrameId, frames])

  const activeFrame = useMemo(
    () => frames?.find((frame) => frame.frameId === activeFrameId) ?? frames?.[0],
    [frames, activeFrameId],
  )

  const status = project?.status ?? "loading"
  const isGenerating = status === "queued" || status === "generating"
  const prompt = project?.prompt ?? ""

  return (
    <div data-component="container">
      <Navbar />
      <div data-component="content" className="ui-editor-shell">
        <header className="ui-editor-header">
          <div>
            <p className="ui-editor-label">UI Editor</p>
            <h1 className="ui-editor-title">{prompt || "Generated UI Frames"}</h1>
            <p className="ui-editor-subtitle">Project ID: {projectId}</p>
          </div>
          <div className={`ui-editor-status ${status}`}>
            {isGenerating ? "Generating" : status}
            {isGenerating && <span className="ui-editor-spinner" aria-hidden="true" />}
          </div>
        </header>

        <div className="ui-editor-grid">
          <aside className="ui-frame-list">
            <h2 className="ui-frame-list-title">Frames</h2>
            <div className="ui-frame-list-items">
              {(frames ?? []).map((frame) => (
                <button
                  key={frame.frameId}
                  className={`ui-frame-item ${frame.frameId === activeFrame?.frameId ? "active" : ""}`}
                  onClick={() => setActiveFrameId(frame.frameId)}
                  type="button"
                >
                  <div className="ui-frame-item-title">{frame.title}</div>
                  <div className="ui-frame-item-meta">
                    {frame.isLoading ? "Generating..." : "Ready"}
                  </div>
                </button>
              ))}
              {!frames?.length && <div className="ui-frame-empty">No frames yet.</div>}
            </div>
          </aside>

          <section className="ui-frame-preview">
            <div className="ui-frame-preview-header">
              <div>
                <p className="ui-frame-preview-label">Preview</p>
                <h2 className="ui-frame-preview-title">{activeFrame?.title ?? "Select a frame"}</h2>
              </div>
            </div>
            <div className="ui-frame-preview-body">
              {activeFrame ? (
                <iframe
                  className="ui-frame-iframe"
                  title={activeFrame.title}
                  srcDoc={wrapPreview(activeFrame.htmlContent)}
                />
              ) : (
                <div className="ui-frame-empty">Select a frame to preview.</div>
              )}
            </div>
            <div className="ui-frame-code">
              <p className="ui-frame-preview-label">HTML</p>
              <textarea
                className="ui-frame-code-editor"
                readOnly
                value={activeFrame?.htmlContent ?? ""}
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

const wrapPreview = (htmlContent: string) => `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { margin: 0; background: #0c0c0e; color: #f5f5f7; font-family: "Berkeley Mono", "IBM Plex Mono", ui-monospace, monospace; }
    </style>
  </head>
  <body>
    ${htmlContent || '<div style="padding:24px;color:#a1a1a6;">Awaiting UI content...</div>'}
  </body>
</html>
`.trim()
