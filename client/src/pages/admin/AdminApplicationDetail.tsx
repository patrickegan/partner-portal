import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  ArrowLeft, CheckCircle2, XCircle, Building2, User, Phone, Mail,
  Globe, MapPin, Clock, Zap, AlertCircle
} from "lucide-react";
import { Link } from "wouter";

function Field({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider mb-1" style={{ color: "var(--color-muted)" }}>{label}</dt>
      <dd className="text-sm" style={{ color: "var(--color-foreground)" }}>{String(value)}</dd>
    </div>
  );
}

export default function AdminApplicationDetail() {
  const [, params] = useRoute("/admin/applications/:id");
  const [, navigate] = useLocation();
  const id = parseInt(params?.id || "0");

  const [adminNotes, setAdminNotes] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showApproveConfirm, setShowApproveConfirm] = useState(false);

  const utils = trpc.useUtils();
  const { data: app, isLoading } = trpc.partnerApplications.getById.useQuery({ id }, { enabled: !!id });

  const approveMutation = trpc.partnerApplications.approve.useMutation({
    onSuccess: () => {
      toast.success("Application approved! Welcome email sent.");
      utils.partnerApplications.list.invalidate();
      navigate("/admin/applications");
    },
    onError: (e) => toast.error(e.message),
  });

  const rejectMutation = trpc.partnerApplications.reject.useMutation({
    onSuccess: () => {
      toast.success("Application rejected. Notification email sent.");
      utils.partnerApplications.list.invalidate();
      navigate("/admin/applications");
    },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-64" style={{ color: "var(--color-muted-foreground)" }}>
        Loading application...
      </div>
    );
  }

  if (!app) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--color-muted)" }} />
        <p style={{ color: "var(--color-muted-foreground)" }}>Application not found.</p>
        <Link href="/admin/applications"><Button variant="ghost" className="mt-3">Back to Applications</Button></Link>
      </div>
    );
  }

  const loginUrl = `${window.location.origin}/dashboard`;
  const partnerTypes = [
    app.partnerTypeReferral ? "Referral Partner" : null,
    app.partnerTypeReseller ? "Reseller/Agency Partner" : null,
  ].filter(Boolean).join(", ");

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/admin/applications">
            <button className="flex items-center gap-1.5 text-sm mb-3 hover:opacity-80 transition-opacity" style={{ color: "var(--color-muted-foreground)" }}>
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Applications
            </button>
          </Link>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>{app.companyName}</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>
            Application #{app.id} · Submitted {format(new Date(app.createdAt), "MMMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
        <div>
          {app.status === "pending" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium status-pending">
              <Clock className="w-3.5 h-3.5" /> Pending Review
            </span>
          )}
          {app.status === "approved" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium status-approved">
              <CheckCircle2 className="w-3.5 h-3.5" /> Approved
            </span>
          )}
          {app.status === "rejected" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium status-rejected">
              <XCircle className="w-3.5 h-3.5" /> Rejected
            </span>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Contact Info */}
        <div className="rounded-xl p-5 space-y-4" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Contact Information</h2>
          </div>
          <dl className="space-y-3">
            <Field label="Name" value={`${app.firstName} ${app.lastName}`} />
            <Field label="Email" value={app.email} />
            <Field label="Phone" value={app.phone} />
          </dl>
        </div>

        {/* Company Info */}
        <div className="rounded-xl p-5 space-y-4" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Company Details</h2>
          </div>
          <dl className="space-y-3">
            <Field label="Company" value={app.companyName} />
            <Field label="Website" value={app.websiteUrl} />
            <Field label="Industry" value={app.industry} />
            <Field label="Company Size" value={app.companySize ? `${app.companySize} employees` : undefined} />
            {(app.city || app.state) && (
              <Field label="Location" value={[app.streetAddress, app.city, app.state, app.zip].filter(Boolean).join(", ")} />
            )}
          </dl>
        </div>

        {/* Partnership Details */}
        <div className="rounded-xl p-5 space-y-4 md:col-span-2" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Partnership Details</h2>
          </div>
          <dl className="grid md:grid-cols-2 gap-4">
            <Field label="Partnership Type" value={partnerTypes || "Not specified"} />
            <Field label="How They Heard" value={app.howHeard} />
            <Field label="Works with Auto Shops" value={app.worksWithAutoShops === "yes" ? `Yes — ${app.autoShopCount || "?"} shops` : app.worksWithAutoShops === "no" ? "No" : undefined} />
            <Field label="Existing Tech Platforms" value={app.existingTechPlatforms} />
          </dl>
          {app.whyPartner && (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "var(--color-muted)" }}>Why They Want to Partner</dt>
              <dd className="text-sm p-3 rounded-lg" style={{ background: "var(--color-surface-2)", color: "var(--color-foreground)" }}>{app.whyPartner}</dd>
            </div>
          )}
        </div>
      </div>

      {/* Admin Notes (if reviewed) */}
      {app.adminNotes && (
        <div className="rounded-xl p-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <h2 className="font-semibold text-sm mb-2" style={{ fontFamily: "var(--font-display)" }}>Admin Notes</h2>
          <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>{app.adminNotes}</p>
        </div>
      )}

      {/* Action Panel (only for pending) */}
      {app.status === "pending" && (
        <div className="rounded-xl p-6 space-y-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <h2 className="font-semibold" style={{ fontFamily: "var(--font-display)" }}>Review Decision</h2>

          <div className="space-y-2">
            <Label htmlFor="adminNotes">Internal Notes (optional — not sent to applicant)</Label>
            <Textarea
              id="adminNotes"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add internal notes about this application..."
              rows={3}
              className="resize-none"
              style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }}
            />
          </div>

          {showRejectForm && (
            <div className="space-y-2 p-4 rounded-lg" style={{ background: "oklch(0.55 0.22 25 / 0.08)", border: "1px solid oklch(0.55 0.22 25 / 0.2)" }}>
              <Label htmlFor="customMessage">Custom rejection message (optional — included in email)</Label>
              <Textarea
                id="customMessage"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Add a personalized message to the rejection email..."
                rows={3}
                className="resize-none"
                style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }}
              />
            </div>
          )}

          <div className="flex items-center gap-3">
            {!showApproveConfirm && !showRejectForm && (
              <>
                <Button
                  onClick={() => setShowApproveConfirm(true)}
                  className="gap-2"
                  style={{ background: "oklch(0.60 0.16 145)", color: "white" }}
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve Application
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowRejectForm(true)}
                  className="gap-2"
                  style={{ borderColor: "oklch(0.55 0.22 25 / 0.4)", color: "oklch(0.62 0.20 25)" }}
                >
                  <XCircle className="w-4 h-4" /> Reject Application
                </Button>
              </>
            )}

            {showApproveConfirm && (
              <div className="flex items-center gap-3 w-full">
                <p className="text-sm flex-1" style={{ color: "var(--color-muted-foreground)" }}>
                  This will approve the application and send a welcome email with login instructions.
                </p>
                <Button
                  onClick={() => approveMutation.mutate({ id: app.id, adminNotes, loginUrl })}
                  disabled={approveMutation.isPending}
                  style={{ background: "oklch(0.60 0.16 145)", color: "white" }}
                >
                  {approveMutation.isPending ? "Approving..." : "Confirm Approve"}
                </Button>
                <Button variant="ghost" onClick={() => setShowApproveConfirm(false)}>Cancel</Button>
              </div>
            )}

            {showRejectForm && (
              <div className="flex items-center gap-3 w-full">
                <Button
                  onClick={() => rejectMutation.mutate({ id: app.id, adminNotes, customMessage })}
                  disabled={rejectMutation.isPending}
                  style={{ background: "oklch(0.55 0.22 25)", color: "white" }}
                >
                  {rejectMutation.isPending ? "Rejecting..." : "Confirm Reject"}
                </Button>
                <Button variant="ghost" onClick={() => setShowRejectForm(false)}>Cancel</Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
