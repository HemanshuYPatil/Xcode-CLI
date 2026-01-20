"use client"

import { Bot, Cable, Cpu, GitMerge, Layers, Terminal } from "lucide-react"
import { motion } from "framer-motion"

const features = [
  {
    title: "Provider + Model Switch",
    description: "Swap providers, models, and variants in seconds.",
    icon: Layers,
  },
  {
    title: "Free Models Included",
    description: "Start with Xcode models, then bring your own keys.",
    icon: Cpu,
  },
  {
    title: "CLI + TUI + Web",
    description: "Stay in the terminal UI or launch the web interface.",
    icon: Terminal,
  },
  {
    title: "MCP Servers",
    description: "Add Model Context Protocol servers for tools and data.",
    icon: Cable,
  },
  {
    title: "Custom Tools",
    description: "Drop .ts tools into .opencode/tool to extend Xcode.",
    icon: Bot,
  },
  {
    title: "Session Control",
    description: "Resume work with sessions, snapshots, and history.",
    icon: GitMerge,
  },
]

export function FeatureGrid() {
  return (
    <section className="py-28 px-6 sm:px-8 max-w-6xl mx-auto relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)] pointer-events-none" />
      
      <div className="text-center mb-16">
        <p className="text-xs tracking-[0.35em] uppercase text-white/40 mb-4">Feature Highlights</p>
        <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white">Built for shipping real code</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Focused features that make the agent reliable, fast, and easy to adopt.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
            className="group relative p-6 border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-colors overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="relative z-10">
              <div className="w-11 h-11 bg-white/5 flex items-center justify-center mb-5 border border-white/10 group-hover:border-white/20 transition-colors">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
