import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { ArrowRight, Users, TrendingUp, Shield, Star } from "lucide-react";

const LOGO_URL = "/manus-storage/SparkLogo-white-Color-125_47d18bed.png";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Nav */}
      <header className="border-b sticky top-0 z-10" style={{ borderColor: "var(--color-border)", background: "oklch(0.08 0.01 250 / 0.95)", backdropFilter: "blur(12px)" }}>
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="Spark Interactive" className="h-8 w-auto object-contain" />
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--color-surface-3)", color: "var(--color-muted-foreground)" }}>Partner Portal</span>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="sm" className="spark-gradient text-white hover:opacity-90">
                  Go to Dashboard <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button variant="ghost" size="sm" style={{ color: "var(--color-muted-foreground)" }}>Partner Login</Button>
                </a>
                <Link href="/apply">
                  <Button size="sm" className="spark-gradient text-white hover:opacity-90">Apply Now</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 50% at 50% -20%, oklch(0.68 0.19 42 / 0.12), transparent)" }} />
        <div className="container py-24 text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-6" style={{ background: "oklch(0.68 0.19 42 / 0.12)", color: "var(--color-spark-orange)", border: "1px solid oklch(0.68 0.19 42 / 0.25)" }}>
            <Star className="w-3 h-3" />
            Spark Interactive Partner Program
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            Grow Together with<br />
            <span className="spark-text-gradient">Spark Interactive</span>
          </h1>
          <p className="text-xl max-w-2xl mx-auto mb-10" style={{ color: "var(--color-muted-foreground)" }}>
            Join our partner network and help automotive repair shops transform their marketing. Earn commissions by referring clients to our industry-leading direct mail and video marketing solutions.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/apply">
              <Button size="lg" className="spark-gradient text-white hover:opacity-90 h-12 px-8 text-base font-semibold">
                Apply to Become a Partner <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            {!isAuthenticated && (
              <a href={getLoginUrl()}>
                <Button size="lg" variant="outline" className="h-12 px-8 text-base" style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}>
                  Partner Login
                </Button>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t" style={{ borderColor: "var(--color-border)" }}>
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>Why Partner with Spark Interactive?</h2>
            <p style={{ color: "var(--color-muted-foreground)" }}>Everything you need to grow a successful referral business.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: TrendingUp, title: "Competitive Commissions", desc: "Earn industry-leading referral commissions on every closed deal you bring to Spark Interactive." },
              { icon: Users, title: "Dedicated Support", desc: "Get a dedicated partner success manager and access to training resources to help you succeed." },
              { icon: Shield, title: "Trusted Brand", desc: "Represent a company with 30+ years of marketing expertise and hundreds of satisfied automotive clients." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl p-6" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: "oklch(0.68 0.19 42 / 0.15)" }}>
                  <Icon className="w-5 h-5" style={{ color: "var(--color-spark-orange)" }} />
                </div>
                <h3 className="font-semibold mb-2" style={{ fontFamily: "var(--font-display)" }}>{title}</h3>
                <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t" style={{ borderColor: "var(--color-border)" }}>
        <div className="container max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>How It Works</h2>
          </div>
          <div className="space-y-4">
            {[
              { step: "01", title: "Apply Online", desc: "Fill out our partner application form. No login required — takes less than 5 minutes." },
              { step: "02", title: "Get Approved", desc: "Our team reviews your application and reaches out within 2–3 business days." },
              { step: "03", title: "Access Your Dashboard", desc: "Log in to your partner portal to submit referrals and track your pipeline." },
              { step: "04", title: "Earn Commissions", desc: "Get paid when your referrals close. Track every deal in real time." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex items-start gap-4 p-5 rounded-xl" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
                <div className="text-2xl font-bold shrink-0 w-12" style={{ color: "oklch(0.68 0.19 42 / 0.5)", fontFamily: "var(--font-display)" }}>{step}</div>
                <div>
                  <h3 className="font-semibold mb-1" style={{ fontFamily: "var(--font-display)" }}>{title}</h3>
                  <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t" style={{ borderColor: "var(--color-border)" }}>
        <div className="container text-center">
          <div className="max-w-xl mx-auto p-10 rounded-2xl" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
            <img src={LOGO_URL} alt="Spark Interactive" className="h-10 w-auto object-contain mx-auto mb-6" />
            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>Ready to Get Started?</h2>
            <p className="mb-6 text-sm" style={{ color: "var(--color-muted-foreground)" }}>Apply today and join hundreds of partners growing with Spark Interactive.</p>
            <Link href="/apply">
              <Button size="lg" className="spark-gradient text-white hover:opacity-90 w-full h-12 font-semibold">
                Apply Now — It's Free <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div>
              <img src={LOGO_URL} alt="Spark Interactive" className="h-8 w-auto object-contain mb-3" />
              <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                Helping automotive repair shops transform their marketing through direct mail, video storytelling, and AI-powered campaigns.
              </p>
            </div>
            {/* Links */}
            <div>
              <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--color-foreground)" }}>Partner Program</h4>
              <ul className="space-y-2 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                <li><Link href="/apply" className="hover:text-white transition-colors">Apply to Become a Partner</Link></li>
                <li><a href={getLoginUrl()} className="hover:text-white transition-colors">Partner Login</a></li>
              </ul>
            </div>
            {/* Contact */}
            <div>
              <h4 className="text-sm font-semibold mb-3" style={{ color: "var(--color-foreground)" }}>Contact Us</h4>
              <ul className="space-y-2 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                <li><a href="mailto:partners@sparkinteractive.com" className="hover:text-white transition-colors">partners@sparkinteractive.com</a></li>
                <li><a href="https://sparkinteractive.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">sparkinteractive.com</a></li>
                <li>Santa Barbara, CA</li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs" style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}>
            <span>© {new Date().getFullYear()} Spark Interactive. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <a href="mailto:partners@sparkinteractive.com" className="hover:text-white transition-colors">Contact</a>
              <span>|</span>
              <span>partner.sparkinteractive.com</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
