import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { TrendingUp } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const STATUS_OPTIONS = ["new", "in_review", "accepted", "closed_won", "closed_lost"] as const;

export default function AdminReferrals() {
  const utils = trpc.useUtils();
  const { data: referrals, isLoading } = trpc.referrals.all.useQuery();

  const updateStatus = trpc.referrals.updateStatus.useMutation({
    onSuccess: () => {
      utils.referrals.all.invalidate();
      toast.success("Referral status updated.");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>All Referrals</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>Manage and update referral statuses</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm" style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          <TrendingUp className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
          <span className="font-medium">{referrals?.length || 0}</span>
          <span style={{ color: "var(--color-muted-foreground)" }}>total referrals</span>
        </div>
      </div>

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
              <tr><td colSpan={6} className="text-center py-12" style={{ color: "var(--color-muted-foreground)" }}>No referrals submitted yet.</td></tr>
            ) : (
              referrals.map((ref, i) => (
                <tr key={ref.id} style={{ borderBottom: i < referrals.length - 1 ? "1px solid var(--color-border-subtle)" : "none" }}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-sm">{ref.businessName}</div>
                    {ref.city && <div className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>{ref.city}, {ref.state}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">{ref.contactFirstName} {ref.contactLastName}</div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>{ref.contactEmail}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm capitalize" style={{ color: "var(--color-muted-foreground)" }}>
                      {ref.productType.replace(/_/g, " ")}
                    </span>
                    {ref.levelOfInterest && (
                      <div className="text-xs mt-0.5 capitalize" style={{ color: ref.levelOfInterest === "hot" ? "oklch(0.68 0.19 42)" : ref.levelOfInterest === "warm" ? "oklch(0.75 0.18 75)" : "var(--color-muted)" }}>
                        {ref.levelOfInterest}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                    {ref.estimatedDealValue ? `$${Number(ref.estimatedDealValue).toLocaleString()}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                    {format(new Date(ref.createdAt), "MMM d, yyyy")}
                  </td>
                  <td className="px-4 py-3">
                    <Select
                      value={ref.status}
                      onValueChange={(v) => updateStatus.mutate({ id: ref.id, status: v as any })}
                    >
                      <SelectTrigger className="h-7 text-xs w-36" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs capitalize">{s.replace(/_/g, " ")}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
