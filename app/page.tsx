import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, BookOpen, BrainCircuit, HeartHandshake, Sparkles, Target, Zap } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">SkillSwap</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/sign-in">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-24 md:py-32 lg:py-40">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background"></div>
          <div className="container mx-auto px-4 text-center md:px-6">
            <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              Exchange Skills. <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">Learn Actively.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Teach what you know to learn what you want. A community built on sharing knowledge, with zero money involved.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/sign-up">
                <Button size="lg" className="h-12 px-8 text-base">
                  Get Started <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button size="lg" variant="outline" className="h-12 px-8 text-base">
                  How it works
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-20 md:py-28">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How It Works</h2>
              <p className="mt-4 text-muted-foreground">Start swapping skills in three simple steps.</p>
            </div>
            
            <div className="mt-16 grid gap-8 md:grid-cols-3">
              <div className="relative flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <BookOpen className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold">1. List Your Skills</h3>
                <p className="mt-2 text-muted-foreground">
                  Create a profile outlining the skills you can teach and the ones you want to learn.
                </p>
              </div>
              
              <div className="relative flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold">2. Get Matched</h3>
                <p className="mt-2 text-muted-foreground">
                  Our AI intelligently finds the best matches based on mutual interests and skill gaps.
                </p>
              </div>
              
              <div className="relative flex flex-col items-center text-center">
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <HeartHandshake className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold">3. Swap Knowledge</h3>
                <p className="mt-2 text-muted-foreground">
                  Book a session, meet over video, and exchange knowledge. Earn karma for teaching!
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Why SkillSwap Section */}
        <section className="bg-muted/50 py-20 md:py-28">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Why SkillSwap?</h2>
              <p className="mt-4 text-muted-foreground">A completely new way to grow personally and professionally.</p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-3">
              <div className="rounded-2xl border bg-background p-8 shadow-sm transition-all hover:shadow-md">
                <BrainCircuit className="mb-4 h-10 w-10 text-primary" />
                <h3 className="text-xl font-semibold">AI-Powered Matching</h3>
                <p className="mt-2 text-muted-foreground">
                  No more endless searching. Our intelligent algorithm connects you with the perfect learning partner instantly.
                </p>
              </div>

              <div className="rounded-2xl border bg-background p-8 shadow-sm transition-all hover:shadow-md">
                <Target className="mb-4 h-10 w-10 text-primary" />
                <h3 className="text-xl font-semibold">Karma-Based Fairness</h3>
                <p className="mt-2 text-muted-foreground">
                  Zero money involved. Earn karma by teaching others, and spend it when you want to learn something new.
                </p>
              </div>

              <div className="rounded-2xl border bg-background p-8 shadow-sm transition-all hover:shadow-md">
                <Zap className="mb-4 h-10 w-10 text-primary" />
                <h3 className="text-xl font-semibold">Real Skill Growth</h3>
                <p className="mt-2 text-muted-foreground">
                  Learn through live, active teaching rather than passive video courses. Retain more of what you learn.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-24 text-center">
          <div className="container mx-auto px-4 md:px-6">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to start swapping?</h2>
            <p className="mt-4 text-muted-foreground">Join the community today and start learning for free.</p>
            <div className="mt-8">
              <Link href="/sign-up">
                <Button size="lg" className="h-12 px-8 text-base">
                  Create Your Free Account
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-background py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground md:px-6">
          <p>© {new Date().getFullYear()} SkillSwap. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
