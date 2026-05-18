import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Mail,
  ChevronDown,
  ChevronUp,
  Save,
  RefreshCw,
  Info,
  CheckCircle2,
} from "lucide-react";

const emailSettingSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  bodyHtml: z.string().min(1, "Body is required"),
  sigName: z.string().min(1, "Signature name is required"),
  sigTitle: z.string().min(1, "Title is required"),
  sigPhone: z.string().min(1, "Phone is required"),
  sigEmail: z.string().email("Valid email required"),
});
type EmailSettingForm = z.infer<typeof emailSettingSchema>;

const PLACEHOLDER_HELP: Record<string, string[]> = {
  application_confirmation: ["{{firstName}}", "{{companyName}}"],
  approval: ["{{firstName}}", "{{companyName}}", "{{loginUrl}}"],
  rejection: ["{{firstName}}", "{{companyName}}"],
  referral_confirmation: ["{{firstName}}", "{{businessName}}"],
};

function EmailTemplateEditor({
  setting,
  onSaved,
}: {
  setting: {
    id: number;
    emailKey: string;
    label: string;
    subject: string;
    bodyHtml: string;
    sigName: string;
    sigTitle: string;
    sigPhone: string;
    sigEmail: string;
    updatedAt: Date;
  };
  onSaved: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateMutation = trpc.emailSettings.update.useMutation({
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      toast.success(`"${setting.label}" saved successfully`);
      onSaved();
    },
    onError: (err) => toast.error(`Save failed: ${err.message}`),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<EmailSettingForm>({
    resolver: zodResolver(emailSettingSchema),
    defaultValues: {
      subject: setting.subject,
      bodyHtml: setting.bodyHtml,
      sigName: setting.sigName,
      sigTitle: setting.sigTitle,
      sigPhone: setting.sigPhone,
      sigEmail: setting.sigEmail,
    },
  });

  const onSubmit = (data: EmailSettingForm) => {
    updateMutation.mutate({ emailKey: setting.emailKey, label: setting.label, ...data });
    reset(data);
  };

  const placeholders = PLACEHOLDER_HELP[setting.emailKey] || [];

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
    >
      {/* Header row */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:opacity-80 transition-opacity"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: "var(--color-spark-orange-dim)" }}
          >
            <Mail className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: "var(--color-foreground)" }}>
              {setting.label}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>
              Subject: {setting.subject}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="flex items-center gap-1 text-xs text-green-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved
            </span>
          )}
          {isDirty && (
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(249,115,22,0.15)", color: "var(--color-spark-orange)" }}>
              Unsaved changes
            </span>
          )}
          {expanded ? (
            <ChevronUp className="w-4 h-4" style={{ color: "var(--color-muted-foreground)" }} />
          ) : (
            <ChevronDown className="w-4 h-4" style={{ color: "var(--color-muted-foreground)" }} />
          )}
        </div>
      </button>

      {/* Expanded editor */}
      {expanded && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div
            className="px-5 pb-5 space-y-5"
            style={{ borderTop: "1px solid var(--color-border)" }}
          >
            {/* Placeholder reference */}
            {placeholders.length > 0 && (
              <div
                className="flex items-start gap-2 rounded-lg p-3 mt-4"
                style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)" }}
              >
                <Info className="w-4 h-4 mt-0.5 shrink-0 text-blue-400" />
                <p className="text-xs text-blue-300">
                  Available placeholders:{" "}
                  {placeholders.map((p) => (
                    <code
                      key={p}
                      className="mx-1 px-1.5 py-0.5 rounded text-xs"
                      style={{ background: "rgba(59,130,246,0.15)", color: "#93c5fd" }}
                    >
                      {p}
                    </code>
                  ))}
                </p>
              </div>
            )}

            {/* Subject */}
            <div className="space-y-1.5 mt-4">
              <Label style={{ color: "var(--color-muted-foreground)" }}>Email Subject Line</Label>
              <Input
                {...register("subject")}
                placeholder="Subject line..."
                style={{ background: "var(--color-input-bg)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
              />
              {errors.subject && <p className="text-xs text-red-400">{errors.subject.message}</p>}
            </div>

            {/* Body */}
            <div className="space-y-1.5">
              <Label style={{ color: "var(--color-muted-foreground)" }}>
                Email Body{" "}
                <span className="text-xs opacity-60">(HTML supported)</span>
              </Label>
              <Textarea
                {...register("bodyHtml")}
                rows={8}
                placeholder="<p>Hi {{firstName}},</p>..."
                className="font-mono text-xs"
                style={{ background: "var(--color-input-bg)", borderColor: "var(--color-border)", color: "var(--color-foreground)", resize: "vertical" }}
              />
              {errors.bodyHtml && <p className="text-xs text-red-400">{errors.bodyHtml.message}</p>}
            </div>

            {/* Signature */}
            <div>
              <p className="text-sm font-semibold mb-3" style={{ color: "var(--color-foreground)" }}>
                Email Signature
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label style={{ color: "var(--color-muted-foreground)" }}>Name</Label>
                  <Input
                    {...register("sigName")}
                    placeholder="Patrick Egan"
                    style={{ background: "var(--color-input-bg)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                  />
                  {errors.sigName && <p className="text-xs text-red-400">{errors.sigName.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label style={{ color: "var(--color-muted-foreground)" }}>Title</Label>
                  <Input
                    {...register("sigTitle")}
                    placeholder="Founder &amp; President"
                    style={{ background: "var(--color-input-bg)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                  />
                  {errors.sigTitle && <p className="text-xs text-red-400">{errors.sigTitle.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label style={{ color: "var(--color-muted-foreground)" }}>Phone</Label>
                  <Input
                    {...register("sigPhone")}
                    placeholder="805-403-3462"
                    style={{ background: "var(--color-input-bg)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                  />
                  {errors.sigPhone && <p className="text-xs text-red-400">{errors.sigPhone.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label style={{ color: "var(--color-muted-foreground)" }}>Email</Label>
                  <Input
                    {...register("sigEmail")}
                    placeholder="hello@sparkinteractive.com"
                    style={{ background: "var(--color-input-bg)", borderColor: "var(--color-border)", color: "var(--color-foreground)" }}
                  />
                  {errors.sigEmail && <p className="text-xs text-red-400">{errors.sigEmail.message}</p>}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => reset()}
                disabled={!isDirty}
                style={{ borderColor: "var(--color-border)", color: "var(--color-muted-foreground)" }}
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                Reset
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={updateMutation.isPending || !isDirty}
                className="spark-gradient text-white"
              >
                {updateMutation.isPending ? (
                  <span className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Save className="w-3.5 h-3.5" />
                    Save Changes
                  </span>
                )}
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

export default function AdminEmailSettings() {
  const { data: settings, isLoading, refetch } = trpc.emailSettings.list.useQuery();

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--color-foreground)" }}>
          Email Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>
          Customize the subject line, body, and signature for each transactional email sent by the partner portal.
          Changes take effect immediately for all future sends.
        </p>
      </div>

      {/* Info banner */}
      <div
        className="rounded-lg px-4 py-3 flex items-start gap-3"
        style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.2)" }}
      >
        <Info className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--color-spark-orange)" }} />
        <p className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>
          Emails are sent from <strong style={{ color: "var(--color-foreground)" }}>hello@sparkinteractive.com</strong>.
          The signature fields below control how Patrick's name, title, phone, and email appear at the bottom of each email.
        </p>
      </div>

      {/* Template list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 rounded-xl animate-pulse"
              style={{ background: "var(--color-surface)" }}
            />
          ))}
        </div>
      ) : settings && settings.length > 0 ? (
        <div className="space-y-3">
          {settings.map((s) => (
            <EmailTemplateEditor key={s.emailKey} setting={s} onSaved={() => refetch()} />
          ))}
        </div>
      ) : (
        <div
          className="rounded-xl p-8 text-center"
          style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}
        >
          <Mail className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--color-muted-foreground)" }} />
          <p style={{ color: "var(--color-muted-foreground)" }}>No email templates found.</p>
        </div>
      )}
    </div>
  );
}
