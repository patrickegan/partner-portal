import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, CheckCircle2, Building2, User, Package, DollarSign } from "lucide-react";
import { Link } from "wouter";

const schema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  contactFirstName: z.string().min(1, "First name is required"),
  contactLastName: z.string().min(1, "Last name is required"),
  contactTitle: z.string().optional(),
  contactEmail: z.string().email("Valid email required"),
  contactCellPhone: z.string().optional(),
  contactOfficePhone: z.string().optional(),
  streetAddress: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  productType: z.enum(["direct_mail", "video_marketing", "social_media", "website", "other"]),
  estimatedMailVolume: z.number().optional(),
  estimatedDealValue: z.string().optional(),
  estimatedCloseDate: z.string().optional(),
  levelOfInterest: z.enum(["hot", "warm", "cold"]).optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const PRODUCT_LABELS: Record<string, string> = {
  direct_mail: "Direct Mail",
  video_marketing: "Video Marketing",
  social_media: "Social Media",
  website: "Website",
  other: "Other",
};

export default function SubmitReferral() {
  const [, navigate] = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const [productType, setProductType] = useState<string>("");

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const submitMutation = trpc.referrals.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (e) => toast.error(e.message || "Submission failed. Please try again."),
  });

  const onSubmit = (data: FormData) => submitMutation.mutate(data);

  if (submitted) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "oklch(0.60 0.16 145 / 0.15)", border: "2px solid oklch(0.60 0.16 145 / 0.4)" }}>
            <CheckCircle2 className="w-8 h-8" style={{ color: "oklch(0.60 0.16 145)" }} />
          </div>
          <h2 className="text-xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>Referral Submitted!</h2>
          <p className="text-sm mb-6" style={{ color: "var(--color-muted-foreground)" }}>
            Your referral has been submitted. The Spark Interactive team will follow up with this lead promptly. You'll receive a confirmation email shortly.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button onClick={() => setSubmitted(false)} className="spark-gradient text-white">Submit Another</Button>
            <Link href="/my-referrals">
              <Button variant="outline" style={{ borderColor: "var(--color-border)" }}>View My Referrals</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div>
        <Link href="/dashboard">
          <button className="flex items-center gap-1.5 text-sm mb-3 hover:opacity-80 transition-opacity" style={{ color: "var(--color-muted-foreground)" }}>
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
        </Link>
        <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>Submit a Referral</h1>
        <p className="text-sm mt-1" style={{ color: "var(--color-muted-foreground)" }}>Register a new lead for the Spark Interactive team to follow up on.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Business Info */}
        <div className="rounded-xl p-6 space-y-4" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Business Information</h2>
          </div>
          <div className="space-y-1.5">
            <Label>Business / Client Name <span className="text-red-400">*</span></Label>
            <Input {...register("businessName")} placeholder="ABC Auto Repair" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
            {errors.businessName && <p className="text-xs text-red-400">{errors.businessName.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Street Address</Label>
            <Input {...register("streetAddress")} placeholder="123 Main St" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5 col-span-1">
              <Label>City</Label>
              <Input {...register("city")} placeholder="City" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
            </div>
            <div className="space-y-1.5">
              <Label>State</Label>
              <Input {...register("state")} placeholder="CA" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
            </div>
            <div className="space-y-1.5">
              <Label>ZIP</Label>
              <Input {...register("zip")} placeholder="90210" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
            </div>
          </div>
        </div>

        {/* Primary Contact */}
        <div className="rounded-xl p-6 space-y-4" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Primary Contact</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>First Name <span className="text-red-400">*</span></Label>
              <Input {...register("contactFirstName")} placeholder="Jane" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
              {errors.contactFirstName && <p className="text-xs text-red-400">{errors.contactFirstName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Last Name <span className="text-red-400">*</span></Label>
              <Input {...register("contactLastName")} placeholder="Doe" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
              {errors.contactLastName && <p className="text-xs text-red-400">{errors.contactLastName.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Title / Role</Label>
              <Input {...register("contactTitle")} placeholder="Owner, Manager, etc." style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
            </div>
            <div className="space-y-1.5">
              <Label>Email <span className="text-red-400">*</span></Label>
              <Input type="email" {...register("contactEmail")} placeholder="jane@shop.com" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
              {errors.contactEmail && <p className="text-xs text-red-400">{errors.contactEmail.message}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Cell Phone</Label>
              <Input type="tel" {...register("contactCellPhone")} placeholder="(555) 000-0000" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
            </div>
            <div className="space-y-1.5">
              <Label>Office Phone</Label>
              <Input type="tel" {...register("contactOfficePhone")} placeholder="(555) 000-0001" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
            </div>
          </div>
        </div>

        {/* Product Interest */}
        <div className="rounded-xl p-6 space-y-4" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center gap-2 mb-1">
            <Package className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
            <h2 className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>Product Interest</h2>
          </div>
          <div className="space-y-1.5">
            <Label>Product Type <span className="text-red-400">*</span></Label>
            <Select onValueChange={(v) => { setValue("productType", v as any); setProductType(v); }}>
              <SelectTrigger style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }}>
                <SelectValue placeholder="Select a product..." />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PRODUCT_LABELS).map(([v, l]) => (
                  <SelectItem key={v} value={v}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.productType && <p className="text-xs text-red-400">Product type is required</p>}
          </div>

          {/* Direct Mail Conditional Fields */}
          {productType === "direct_mail" && (
            <div className="space-y-4 p-4 rounded-lg" style={{ background: "oklch(0.68 0.19 42 / 0.06)", border: "1px solid oklch(0.68 0.19 42 / 0.2)" }}>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
                <p className="text-sm font-medium">Direct Mail Details</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Est. Monthly Mail Volume (pieces)</Label>
                  <Input type="number" min={0} onChange={(e) => setValue("estimatedMailVolume", parseInt(e.target.value) || undefined)} placeholder="e.g., 5000" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
                </div>
                <div className="space-y-1.5">
                  <Label>Est. Deal Value ($)</Label>
                  <Input {...register("estimatedDealValue")} placeholder="e.g., 12000" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Est. Close Date</Label>
                  <Input type="date" {...register("estimatedCloseDate")} style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
                </div>
                <div className="space-y-1.5">
                  <Label>Level of Interest</Label>
                  <Select onValueChange={(v) => setValue("levelOfInterest", v as any)}>
                    <SelectTrigger style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }}>
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hot">🔥 Hot</SelectItem>
                      <SelectItem value="warm">☀️ Warm</SelectItem>
                      <SelectItem value="cold">❄️ Cold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Notes / Additional Context</Label>
            <Textarea {...register("notes")} placeholder="Any additional context about this lead, their needs, or timing..." rows={4} className="resize-none" style={{ background: "var(--color-surface-2)", borderColor: "var(--color-border)" }} />
          </div>
        </div>

        <Button type="submit" disabled={submitMutation.isPending} className="w-full h-12 spark-gradient text-white hover:opacity-90 font-semibold">
          {submitMutation.isPending ? (
            <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</span>
          ) : "Submit Referral"}
        </Button>
      </form>
    </div>
  );
}
