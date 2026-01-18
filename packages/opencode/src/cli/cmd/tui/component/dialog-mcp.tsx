import { createMemo, createSignal } from "solid-js"
import { useLocal } from "@tui/context/local"
import { useSync } from "@tui/context/sync"
import { map, pipe, entries, sortBy } from "remeda"
import { DialogSelect, type DialogSelectRef, type DialogSelectOption } from "@tui/ui/dialog-select"
import { useTheme } from "../context/theme"
import { Keybind } from "@/util/keybind"
import { TextAttributes } from "@opentui/core"
import { useSDK } from "@tui/context/sdk"

function Status(props: { enabled: boolean; loading: boolean }) {
  const { theme } = useTheme()
  if (props.loading) {
    return <span style={{ fg: theme.textMuted }}>⋯ Loading</span>
  }
  if (props.enabled) {
    return <span style={{ fg: theme.success, attributes: TextAttributes.BOLD }}>✓ Enabled</span>
  }
  return <span style={{ fg: theme.textMuted }}>○ Disabled</span>
}

export function DialogMcp() {
  const local = useLocal()
  const sync = useSync()
  const sdk = useSDK()
  const [, setRef] = createSignal<DialogSelectRef<unknown>>()
  const [loading, setLoading] = createSignal<string | null>(null)
  const websearchName = "websearch"
  const websearchConfig = {
    type: "remote",
    url: "https://mcp.exa.ai/mcp",
    enabled: true,
  } as const

  const options = createMemo(() => {
    // Track sync data and loading state to trigger re-render when they change
    const mcpData = sync.data.mcp
    const loadingMcp = loading()
    const existing = entries(mcpData ?? {})
    const names = new Set(existing.map(([name]) => name))
    names.add(websearchName)
    const sorted = Array.from(names).sort((a, b) => a.localeCompare(b))
    const byName = new Map(existing)

    return pipe(
      sorted,
      map((name) => {
        const status = byName.get(name)
        return {
          value: name,
          title: name,
          description: status ? (status.status === "failed" ? "failed" : status.status) : "not configured",
          footer: <Status enabled={local.mcp.isEnabled(name)} loading={loadingMcp === name} />,
          category: undefined,
        }
      }),
      sortBy((option) => option.title),
    )
  })

  const keybinds = createMemo(() => [
    {
      keybind: Keybind.parse("space")[0],
      title: "toggle",
      onTrigger: async (option: DialogSelectOption<string>) => {
        // Prevent toggling while an operation is already in progress
        if (loading() !== null) return

        setLoading(option.value)
        try {
          const current = sync.data.mcp?.[option.value]
          if (option.value === websearchName && !current) {
            await sdk.client.mcp.add({ name: websearchName, config: websearchConfig })
          } else {
            await local.mcp.toggle(option.value)
          }
          // Refresh MCP status from server
          const status = await sdk.client.mcp.status()
          if (status.data) {
            sync.set("mcp", status.data)
          } else {
            console.error("Failed to refresh MCP status: no data returned")
          }
        } catch (error) {
          console.error("Failed to toggle MCP:", error)
        } finally {
          setLoading(null)
        }
      },
    },
  ])

  return (
    <DialogSelect
      ref={setRef}
      title="MCPs"
      options={options()}
      keybind={keybinds()}
      onSelect={(option) => {
        // Don't close on select, only on escape
      }}
    />
  )
}
