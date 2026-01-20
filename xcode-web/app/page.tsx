import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { FeatureGrid } from "@/components/feature-grid"
import { FAQ } from "@/components/faq"
import { UseCases } from "@/components/use-cases"

export default function Home() {
  return (
    <div data-component="container">
      <Navbar />
      <div data-component="content">
        <Hero />
        <FeatureGrid />
        <UseCases />
        <FAQ />
      </div>
    </div>
  );
}
