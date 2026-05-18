import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, XCircle, Users, TrendingUp, ArrowRight, Zap } from "lucide-react";
import { format } from "date-fns";

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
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

export default function AdminDashboard() {
  const { data: applications } = trpc.partnerApplications.list.useQuery({ status: "all" });
  const { data: partners } = trpc.partners.list.useQuery();
  const { data: referrals } = trpc.referrals.all.useQuery();

  const pending = applications?.filter((a) => a.status === "pending") || [];
  const approved = applications?.filter((a) => a.status === "approved") || [];
  const rejected = applications?.filter((a) => a.status === "rejected") || [];
  const recentApplications = [...(applications || [])].slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-5 h-5" style={{ color: "var(--color-spark-orange)" }} />
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Admin Dashboard</h1>
        </div>
        <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>Spark Interactive Partner Portal — Admin Overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Clock} label="Pending Review" value={pending.length} color="oklch(0.75 0.18 75)" />
        <StatCard icon={CheckCircle2} label="Approved Partners" value={approved.length} color="oklch(0.60 0.16 145)" />
        <StatCard icon={Users} label="Active Partners" value={partners?.length || 0} color="oklch(0.68 0.19 42)" />
        <StatCard icon={TrendingUp} label="Total Referrals" value={referrals?.length || 0} color="oklch(0.60 0.16 250)" />
      </div>

      {/* Pending Applications Alert */}
      {pending.length > 0 && (
        <div className="rounded-xl p-4 flex items-center justify-between" style={{ background: "oklch(0.75 0.18 75 / 0.08)", border: "1px solid oklch(0.75 0.18 75 / 0.25)" }}>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5" style={{ color: "oklch(0.75 0.18 75)" }} />
            <div>
              <p className="font-medium text-sm">{pending.length} application{pending.length !== 1 ? "s" : ""} awaiting review</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>Review and approve or reject pending partner applications.</p>
            </div>
          </div>
          <Link href="/admin/applications">
            <Button size="sm" className="gap-1.5" style={{ background: "oklch(0.75 0.18 75 / 0.2)", color: "oklch(0.75 0.18 75)", border: "1px solid oklch(0.75 0.18 75 / 0.3)" }}>
              Review Now <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="rounded-xl overflow-hidden" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid var(--color-border)" }}>
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Recent Applications</h2>
            <Link href="/admin/applications">
              <button className="text-xs hover:opacity-80" style={{ color: "var(--color-spark-orange)" }}>View all →</button>
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--color-border-subtle)" }}>
            {recentApplications.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm" style={{ color: "var(--color-muted-foreground)" }}>No applications yet.</div>
            ) : (
              recentApplications.map((app) => (
                <div key={app.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{app.companyName}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>{app.firstName} {app.lastName} · {format(new Date(app.createdAt), "MMM d")}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full status-${app.status}`}>{app.status}</span>
                    <Link href={`/admin/applications/${app.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 text-xs">Review</Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Referrals */}
        <div className="rounded-xl overflow-hidden" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid var(--color-border)" }}>
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Recent Referrals</h2>
            <Link href="/admin/referrals">
              <button className="text-xs hover:opacity-80" style={{ color: "var(--color-spark-orange)" }}>View all →</button>
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--color-border-subtle)" }}>
            {!referrals || referrals.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm" style={{ color: "var(--color-muted-foreground)" }}>No referrals yet.</div>
            ) : (
              referrals.slice(0, 5).map((ref) => (
                <div key={ref.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{ref.businessName}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
                      {ref.productType.replace(/_/g, " ")} · {format(new Date(ref.createdAt), "MMM d")}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full status-${ref.status}`}>{ref.status.replace(/_/g, " ")}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
