import { CheckCircle2, FileSearch, RefreshCcw } from "lucide-react"

const cases = [
  {
    title: "Debugging a production issue",
    outcome: "Trace the bug, propose a fix, and generate the patch with minimal context switches.",
    icon: FileSearch,
  },
  {
    title: "Refactoring a legacy module",
    outcome: "Plan changes, update files in batches, and keep diffs reviewable.",
    icon: RefreshCcw,
  },
  {
    title: "Onboarding a new contributor",
    outcome: "Explain the architecture, map key files, and guide the first PR.",
    icon: CheckCircle2,
  },
]

export function UseCases() {
  return (
    <section className="py-24 px-6 sm:px-8">
      <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-start">
        <div>
          <p className="text-xs tracking-[0.35em] uppercase text-white/40 mb-4">Real Use Cases</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Built for real workflows</h2>
          <p className="text-muted-foreground max-w-lg">
            From messy production bugs to onboarding new teammates, Xcode keeps work fast and predictable.
          </p>
        </div>
        <div className="space-y-4">
          {cases.map((item) => (
            <div
              key={item.title}
              className="border border-white/10 bg-white/[0.03] p-5 flex items-start gap-4 hover:border-white/20 transition-colors"
            >
              <div className="w-10 h-10 border border-white/10 bg-white/5 flex items-center justify-center">
                <item.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.outcome}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
