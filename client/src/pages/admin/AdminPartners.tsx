import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { Users, CheckCircle2, Zap } from "lucide-react";

const TIER_COLORS: Record<string, string> = {
  standard: "oklch(0.60 0.01 250)",
  silver: "oklch(0.75 0.02 250)",
  gold: "oklch(0.75 0.18 75)",
  platinum: "oklch(0.68 0.19 42)",
};

export default function AdminPartners() {
  const { data: partners, isLoading } = trpc.partners.list.useQuery();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Active Partners</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>All approved and active Spark Interactive partners</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm" style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          <Users className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
          <span className="font-medium">{partners?.length || 0}</span>
          <span style={{ color: "var(--color-muted-foreground)" }}>total partners</span>
        </div>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
              {["Company", "Partner Type", "Tier", "Status", "Joined"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-muted)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody style={{ background: "var(--color-surface)" }}>
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-12" style={{ color: "var(--color-muted-foreground)" }}>Loading partners...</td></tr>
            ) : !partners || partners.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12" style={{ color: "var(--color-muted-foreground)" }}>No active partners yet.</td></tr>
            ) : (
              partners.map((p, i) => (
                <tr key={p.id} style={{ borderBottom: i < partners.length - 1 ? "1px solid var(--color-border-subtle)" : "none" }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: "oklch(0.68 0.19 42 / 0.15)", color: "var(--color-spark-orange)" }}>
                        {p.companyName.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-sm">{p.companyName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm capitalize" style={{ color: "var(--color-muted-foreground)" }}>{p.partnerType}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium" style={{ color: TIER_COLORS[p.tier] || "var(--color-muted-foreground)", background: `${TIER_COLORS[p.tier] || "oklch(0.60 0.01 250)"}20` }}>
                      {p.tier}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full status-approved">
                      <CheckCircle2 className="w-3 h-3" /> {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                    {format(new Date(p.createdAt), "MMM d, yyyy")}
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
