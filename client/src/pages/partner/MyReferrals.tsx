import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Plus, TrendingUp, Clock, CheckCircle2, XCircle, DollarSign } from "lucide-react";

const STATUS_ICONS: Record<string, any> = {
  new: Clock,
  in_review: Clock,
  accepted: CheckCircle2,
  closed_won: CheckCircle2,
  closed_lost: XCircle,
};

const PRODUCT_LABELS: Record<string, string> = {
  direct_mail: "Direct Mail",
  video_marketing: "Video Marketing",
  social_media: "Social Media",
  website: "Website",
  other: "Other",
};

export default function MyReferrals() {
  const { data: referrals, isLoading } = trpc.referrals.myReferrals.useQuery();

  const stats = {
    total: referrals?.length || 0,
    active: referrals?.filter((r) => ["new", "in_review", "accepted"].includes(r.status)).length || 0,
    won: referrals?.filter((r) => r.status === "closed_won").length || 0,
    totalValue: referrals?.reduce((sum, r) => sum + (r.estimatedDealValue ? Number(r.estimatedDealValue) : 0), 0) || 0,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>My Referrals</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>Track all your submitted referrals and their current status</p>
        </div>
        <Link href="/submit-referral">
          <Button className="gap-2 spark-gradient text-white hover:opacity-90">
            <Plus className="w-4 h-4" /> New Referral
          </Button>
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Submitted", value: stats.total, icon: TrendingUp, color: "oklch(0.60 0.16 250)" },
          { label: "Active Pipeline", value: stats.active, icon: Clock, color: "oklch(0.75 0.18 75)" },
          { label: "Closed Won", value: stats.won, icon: CheckCircle2, color: "oklch(0.68 0.19 42)" },
          { label: "Est. Pipeline Value", value: `$${stats.totalValue.toLocaleString()}`, icon: DollarSign, color: "oklch(0.60 0.16 145)", isString: true },
        ].map(({ label, value, icon: Icon, color, isString }) => (
          <div key={label} className="rounded-xl p-4" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs" style={{ color: "var(--color-muted-foreground)" }}>{label}</span>
              <Icon className="w-3.5 h-3.5" style={{ color }} />
            </div>
            <div className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
              {["Business", "Contact", "Product", "Deal Value", "Submitted", "Status"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-muted)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody style={{ background: "var(--color-surface)" }}>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-12" style={{ color: "var(--color-muted-foreground)" }}>Loading referrals...</td></tr>
            ) : !referrals || referrals.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <TrendingUp className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--color-muted)" }} />
                  <p className="text-sm font-medium mb-1">No referrals yet</p>
                  <p className="text-xs mb-4" style={{ color: "var(--color-muted-foreground)" }}>Submit your first referral to start building your pipeline.</p>
                  <Link href="/submit-referral">
                    <Button size="sm" className="spark-gradient text-white">Submit First Referral</Button>
                  </Link>
                </td>
              </tr>
            ) : (
              referrals.map((ref, i) => {
                const StatusIcon = STATUS_ICONS[ref.status] || Clock;
                return (
                  <tr key={ref.id} style={{ borderBottom: i < referrals.length - 1 ? "1px solid var(--color-border-subtle)" : "none" }}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm">{ref.businessName}</div>
                      {ref.city && <div className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>{ref.city}, {ref.state}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm">{ref.contactFirstName} {ref.contactLastName}</div>
                      {ref.contactTitle && <div className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>{ref.contactTitle}</div>}
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                      {PRODUCT_LABELS[ref.productType] || ref.productType}
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                      {ref.estimatedDealValue ? `$${Number(ref.estimatedDealValue).toLocaleString()}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                      {format(new Date(ref.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium status-${ref.status}`}>
                        <StatusIcon className="w-3 h-3" />
                        {ref.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
