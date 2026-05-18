import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Search, Filter, Eye, Clock, CheckCircle2, XCircle, Users } from "lucide-react";
import { format } from "date-fns";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium status-${status}`}>
      {status === "pending" && <Clock className="w-3 h-3" />}
      {status === "approved" && <CheckCircle2 className="w-3 h-3" />}
      {status === "rejected" && <XCircle className="w-3 h-3" />}
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export default function AdminApplications() {
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [search, setSearch] = useState("");

  const { data: applications, isLoading } = trpc.partnerApplications.list.useQuery({ status: statusFilter });

  const filtered = (applications || []).filter((app) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      app.companyName.toLowerCase().includes(q) ||
      app.firstName.toLowerCase().includes(q) ||
      app.lastName.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q)
    );
  });

  const counts = {
    all: applications?.length || 0,
    pending: applications?.filter((a) => a.status === "pending").length || 0,
    approved: applications?.filter((a) => a.status === "approved").length || 0,
    rejected: applications?.filter((a) => a.status === "rejected").length || 0,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Partner Applications</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>Review and manage incoming partner applications</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm" style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          <Users className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
          <span className="font-medium">{counts.pending}</span>
          <span style={{ color: "var(--color-muted-foreground)" }}>pending review</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--color-muted)" }} />
          <Input
            placeholder="Search by name, company, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }}
          />
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          {(["all", "pending", "approved", "rejected"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-colors"
              style={{
                background: statusFilter === s ? "var(--color-surface-3)" : "transparent",
                color: statusFilter === s ? "var(--color-foreground)" : "var(--color-muted-foreground)",
              }}
            >
              {s} {s !== "all" && <span className="ml-1 text-xs opacity-60">({counts[s]})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
              {["Company", "Contact", "Partnership Type", "Submitted", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-muted)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody style={{ background: "var(--color-surface)" }}>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-12" style={{ color: "var(--color-muted-foreground)" }}>Loading applications...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12" style={{ color: "var(--color-muted-foreground)" }}>
                {search ? "No applications match your search." : "No applications found."}
              </td></tr>
            ) : (
              filtered.map((app, i) => (
                <tr key={app.id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid var(--color-border-subtle)" : "none" }} className="hover:bg-surface-2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-sm">{app.companyName}</div>
                    {app.websiteUrl && <div className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>{app.websiteUrl}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">{app.firstName} {app.lastName}</div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>{app.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {app.partnerTypeReferral ? <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "oklch(0.68 0.19 42 / 0.12)", color: "var(--color-spark-orange)" }}>Referral</span> : null}
                      {app.partnerTypeReseller ? <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "oklch(0.55 0.18 250 / 0.12)", color: "oklch(0.68 0.15 250)" }}>Reseller</span> : null}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                    {format(new Date(app.createdAt), "MMM d, yyyy")}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/applications/${app.id}`}>
                      <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
                        <Eye className="w-3 h-3" /> Review
                      </Button>
                    </Link>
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
