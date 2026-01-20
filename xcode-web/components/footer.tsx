import { Github, Twitter, Disc } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="text-xs tracking-[0.35em] uppercase text-white/50">Xcode</div>
          <p className="text-xs text-muted-foreground max-w-xs">
            Build, test, and ship with the Xcode CLI and web UI.
          </p>
          <p className="text-xs text-muted-foreground">
            (c) {new Date().getFullYear()} Xcode Inc.
          </p>
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <Twitter className="w-5 h-5" />
          <Github className="w-5 h-5" />
          <Disc className="w-5 h-5" />
        </div>
      </div>
    </footer>
  )
}
