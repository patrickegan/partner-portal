import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Zap, TrendingUp, CheckCircle2, Clock, Plus, ArrowRight, Award } from "lucide-react";

const TIER_LABELS: Record<string, string> = {
  standard: "Standard Partner",
  silver: "Silver Partner",
  gold: "Gold Partner",
  platinum: "Platinum Partner",
};

const STATUS_COLORS: Record<string, string> = {
  new: "oklch(0.60 0.16 250)",
  in_review: "oklch(0.75 0.18 75)",
  accepted: "oklch(0.60 0.16 145)",
  closed_won: "oklch(0.68 0.19 42)",
  closed_lost: "oklch(0.55 0.22 25)",
};

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: any; color: string }) {
  return (
    <div className="rounded-xl p-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
      <div className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>{value}</div>
    </div>
  );
}

export default function PartnerDashboard() {
  const { user } = useAuth();
  const { data: partner } = trpc.partners.me.useQuery();
  const { data: referrals } = trpc.referrals.myReferrals.useQuery();

  const total = referrals?.length || 0;
  const active = referrals?.filter((r) => ["new", "in_review", "accepted"].includes(r.status)).length || 0;
  const won = referrals?.filter((r) => r.status === "closed_won").length || 0;
  const recentReferrals = (referrals || []).slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl p-6 relative overflow-hidden" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 80% at 100% 50%, oklch(0.68 0.19 42 / 0.08), transparent)" }} />
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5" style={{ color: "var(--color-spark-orange)" }} />
              <span className="text-sm font-medium" style={{ color: "var(--color-spark-orange)" }}>Spark Interactive Partner Portal</span>
            </div>
            <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: "var(--font-display)" }}>
              Welcome back, {user?.name?.split(" ")[0] || "Partner"}!
            </h1>
            <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>
              {partner ? partner.companyName : "Your partner account is active."}
            </p>
          </div>
          {partner && (
            <div className="text-right">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: "oklch(0.68 0.19 42 / 0.12)", border: "1px solid oklch(0.68 0.19 42 / 0.25)" }}>
                <Award className="w-3.5 h-3.5" style={{ color: "var(--color-spark-orange)" }} />
                <span className="text-xs font-medium capitalize" style={{ color: "var(--color-spark-orange)" }}>
                  {TIER_LABELS[partner.tier] || partner.tier}
                </span>
              </div>
              <p className="text-xs mt-2 capitalize" style={{ color: "var(--color-muted)" }}>
                {partner.partnerType} partner · {partner.status}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* No partner record yet */}
      {!partner && (
        <div className="rounded-xl p-6 text-center" style={{ background: "oklch(0.75 0.18 75 / 0.08)", border: "1px solid oklch(0.75 0.18 75 / 0.25)" }}>
          <Clock className="w-8 h-8 mx-auto mb-3" style={{ color: "oklch(0.75 0.18 75)" }} />
          <h3 className="font-semibold mb-1" style={{ fontFamily: "var(--font-display)" }}>Account Setup Pending</h3>
          <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>
            Your partner account is being set up. If you were recently approved, please contact{" "}
            <a href="mailto:sparkteam@sparkinteractive.com" className="underline" style={{ color: "var(--color-spark-orange)" }}>
              sparkteam@sparkinteractive.com
            </a>
            .
          </p>
        </div>
      )}

      {/* Stats */}
      {partner && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <StatCard label="Total Referrals" value={total} icon={TrendingUp} color="oklch(0.60 0.16 250)" />
            <StatCard label="Active Pipeline" value={active} icon={Clock} color="oklch(0.75 0.18 75)" />
            <StatCard label="Closed Won" value={won} icon={CheckCircle2} color="oklch(0.68 0.19 42)" />
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-3">
            <Link href="/submit-referral">
              <Button className="gap-2 spark-gradient text-white hover:opacity-90">
                <Plus className="w-4 h-4" /> Submit New Referral
              </Button>
            </Link>
            <Link href="/my-referrals">
              <Button variant="outline" className="gap-2" style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}>
                View All Referrals <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Recent Referrals */}
          <div className="rounded-xl overflow-hidden" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
            <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid var(--color-border)" }}>
              <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Recent Referrals</h2>
              <Link href="/my-referrals">
                <button className="text-xs hover:opacity-80" style={{ color: "var(--color-spark-orange)" }}>View all →</button>
              </Link>
            </div>
            {recentReferrals.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--color-muted)" }} />
                <p className="text-sm font-medium mb-1">No referrals yet</p>
                <p className="text-xs mb-4" style={{ color: "var(--color-muted-foreground)" }}>Submit your first referral to get started.</p>
                <Link href="/submit-referral">
                  <Button size="sm" className="spark-gradient text-white">Submit First Referral</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--color-border-subtle)" }}>
                {recentReferrals.map((ref) => (
                  <div key={ref.id} className="px-5 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{ref.businessName}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
                        {ref.contactFirstName} {ref.contactLastName} · {ref.productType.replace(/_/g, " ")}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full status-${ref.status}`}>
                      {ref.status.replace(/_/g, " ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
