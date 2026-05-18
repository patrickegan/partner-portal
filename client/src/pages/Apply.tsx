import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CheckCircle2, Zap, ArrowRight, Building2, Users, Globe, Phone, Mail, MapPin } from "lucide-react";
import { Link } from "wouter";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(7, "Phone number is required"),
  companyName: z.string().min(1, "Company name is required"),
  websiteUrl: z.string().optional(),
  streetAddress: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  companySize: z.enum(["1-5", "6-20", "21-50", "51-200", "200+"]).optional(),
  industry: z.string().optional(),
  howHeard: z.string().optional(),
  partnerTypeReferral: z.boolean(),
  partnerTypeReseller: z.boolean(),
  whyPartner: z.string().optional(),
  worksWithAutoShops: z.enum(["yes", "no"]).optional(),
  autoShopCount: z.number().optional(),
  existingTechPlatforms: z.string().optional(),
  agreedToTerms: z.boolean().refine((v) => v === true, { message: "You must agree to the partner terms" }),
});

type FormData = z.infer<typeof schema>;

export default function Apply() {
  const [submitted, setSubmitted] = useState(false);
  const [worksWithShops, setWorksWithShops] = useState<string | undefined>();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      partnerTypeReferral: false,
      partnerTypeReseller: false,
      agreedToTerms: false,
    },
  });

  const submitMutation = trpc.partnerApplications.submit.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: (err) => toast.error(err.message || "Submission failed. Please try again."),
  });

  const onSubmit = (data: FormData) => {
    submitMutation.mutate(data);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "var(--color-background)" }}>
        <div className="max-w-lg w-full text-center">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: "oklch(0.60 0.16 145 / 0.15)", border: "2px solid oklch(0.60 0.16 145 / 0.4)" }}>
            <CheckCircle2 className="w-10 h-10" style={{ color: "oklch(0.60 0.16 145)" }} />
          </div>
          <h1 className="text-3xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>Application Submitted!</h1>
          <p className="mb-2" style={{ color: "var(--color-muted-foreground)" }}>
            Thank you for applying to the Spark Interactive Partner Program. We've received your application and will review it within 2–3 business days.
          </p>
          <p className="text-sm mb-8" style={{ color: "var(--color-muted)" }}>
            A confirmation email has been sent to your inbox.
          </p>
          <Link href="/">
            <Button variant="outline" className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--color-background)" }}>
      {/* Header */}
      <header className="border-b sticky top-0 z-10" style={{ borderColor: "var(--color-border)", background: "oklch(0.08 0.01 250 / 0.95)", backdropFilter: "blur(12px)" }}>
        <div className="container py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/manus-storage/SparkLogo-white-Color-125_47d18bed.png"
              alt="Spark Interactive"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <span className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>Partner Application</span>
        </div>
      </header>

      <div style={{ maxWidth: "760px", margin: "0 auto", padding: "3rem 1.5rem" }}>
        {/* Hero */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-4" style={{ background: "oklch(0.68 0.19 42 / 0.12)", color: "var(--color-spark-orange)", border: "1px solid oklch(0.68 0.19 42 / 0.25)" }}>
            <Zap className="w-3 h-3" />
            Partner Program Application
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            Become a <span className="spark-text-gradient">Spark Interactive</span> Partner
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "var(--color-muted-foreground)" }}>
            Join our partner network and grow your business by referring clients to our industry-leading automotive marketing solutions.
          </p>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

          {/* Section: Contact Info */}
          <div className="rounded-xl p-6 space-y-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
              <h2 className="font-semibold" style={{ fontFamily: "var(--font-display)" }}>Contact Information</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">First Name <span className="text-red-400">*</span></Label>
                <Input id="firstName" {...register("firstName")} placeholder="John" className="bg-surface-2 border-border" />
                {errors.firstName && <p className="text-xs text-red-400">{errors.firstName.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Last Name <span className="text-red-400">*</span></Label>
                <Input id="lastName" {...register("lastName")} placeholder="Smith" className="bg-surface-2 border-border" />
                {errors.lastName && <p className="text-xs text-red-400">{errors.lastName.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address <span className="text-red-400">*</span></Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--color-muted)" }} />
                  <Input id="email" type="email" {...register("email")} placeholder="john@company.com" className="pl-9 bg-surface-2 border-border" />
                </div>
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number <span className="text-red-400">*</span></Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--color-muted)" }} />
                  <Input id="phone" type="tel" {...register("phone")} placeholder="(555) 000-0000" className="pl-9 bg-surface-2 border-border" />
                </div>
                {errors.phone && <p className="text-xs text-red-400">{errors.phone.message}</p>}
              </div>
            </div>
          </div>

          {/* Section: Company Info */}
          <div className="rounded-xl p-6 space-y-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
              <h2 className="font-semibold" style={{ fontFamily: "var(--font-display)" }}>Company Details</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="companyName">Company Name <span className="text-red-400">*</span></Label>
                <Input id="companyName" {...register("companyName")} placeholder="Acme Marketing Co." className="bg-surface-2 border-border" />
                {errors.companyName && <p className="text-xs text-red-400">{errors.companyName.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="websiteUrl">Website URL</Label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--color-muted)" }} />
                  <Input id="websiteUrl" {...register("websiteUrl")} placeholder="https://yoursite.com" className="pl-9 bg-surface-2 border-border" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Company Size</Label>
                <Select onValueChange={(v) => setValue("companySize", v as any)}>
                  <SelectTrigger className="bg-surface-2 border-border">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {["1-5", "6-20", "21-50", "51-200", "200+"].map((s) => (
                      <SelectItem key={s} value={s}>{s} employees</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="streetAddress">Business Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4" style={{ color: "var(--color-muted)" }} />
                <Input id="streetAddress" {...register("streetAddress")} placeholder="Street address" className="pl-9 bg-surface-2 border-border" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5 col-span-1">
                <Label htmlFor="city">City</Label>
                <Input id="city" {...register("city")} placeholder="City" className="bg-surface-2 border-border" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="state">State</Label>
                <Input id="state" {...register("state")} placeholder="CA" className="bg-surface-2 border-border" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="zip">ZIP Code</Label>
                <Input id="zip" {...register("zip")} placeholder="90210" className="bg-surface-2 border-border" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="industry">Industry / Business Type</Label>
              <Input id="industry" {...register("industry")} placeholder="e.g., Marketing Agency, Automotive Consultant" className="bg-surface-2 border-border" />
            </div>
          </div>

          {/* Section: Partnership Details */}
          <div className="rounded-xl p-6 space-y-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4" style={{ color: "var(--color-spark-orange)" }} />
              <h2 className="font-semibold" style={{ fontFamily: "var(--font-display)" }}>Partnership Details</h2>
            </div>

            <div className="space-y-2">
              <Label>Partnership Type Interest <span className="text-red-400">*</span></Label>
              <div className="space-y-3">
                <label className="flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors" style={{ border: "1px solid var(--color-border)", background: watch("partnerTypeReferral") ? "oklch(0.68 0.19 42 / 0.08)" : "var(--color-surface-2)" }}>
                  <Checkbox
                    checked={watch("partnerTypeReferral")}
                    onCheckedChange={(v) => setValue("partnerTypeReferral", !!v)}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="font-medium text-sm">Referral Partner</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>Refer clients to Spark Interactive and earn commissions on closed deals.</p>
                  </div>
                </label>
                <label className="flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors" style={{ border: "1px solid var(--color-border)", background: watch("partnerTypeReseller") ? "oklch(0.68 0.19 42 / 0.08)" : "var(--color-surface-2)" }}>
                  <Checkbox
                    checked={watch("partnerTypeReseller")}
                    onCheckedChange={(v) => setValue("partnerTypeReseller", !!v)}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="font-medium text-sm">Reseller / Agency Partner</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-muted-foreground)" }}>Resell Spark Interactive services to your clients under your brand.</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="howHeard">How did you hear about Spark Interactive?</Label>
              <Input id="howHeard" {...register("howHeard")} placeholder="Referral, Google, Conference, etc." className="bg-surface-2 border-border" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="whyPartner">Why do you want to partner with us?</Label>
              <Textarea id="whyPartner" {...register("whyPartner")} placeholder="Tell us about your goals and how you see this partnership working..." rows={4} className="bg-surface-2 border-border resize-none" />
            </div>

            <div className="space-y-3">
              <Label>Do you currently work with automotive repair shops?</Label>
              <div className="flex gap-3">
                {["yes", "no"].map((v) => (
                  <label key={v} className="flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer capitalize" style={{ border: `1px solid ${worksWithShops === v ? "var(--color-spark-orange)" : "var(--color-border)"}`, background: worksWithShops === v ? "oklch(0.68 0.19 42 / 0.1)" : "var(--color-surface-2)" }}>
                    <input type="radio" name="worksWithAutoShops" value={v} onChange={() => { setWorksWithShops(v); setValue("worksWithAutoShops", v as "yes" | "no"); }} className="sr-only" />
                    {v === "yes" ? "Yes" : "No"}
                  </label>
                ))}
              </div>
              {worksWithShops === "yes" && (
                <div className="space-y-1.5">
                  <Label htmlFor="autoShopCount">How many shops do you work with?</Label>
                  <Input id="autoShopCount" type="number" min={1} onChange={(e) => setValue("autoShopCount", parseInt(e.target.value) || undefined)} placeholder="e.g., 15" className="bg-surface-2 border-border w-40" />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="existingTechPlatforms">Existing marketing technology platforms you use</Label>
              <Textarea id="existingTechPlatforms" {...register("existingTechPlatforms")} placeholder="e.g., HubSpot, Mailchimp, Vendasta, etc." rows={2} className="bg-surface-2 border-border resize-none" />
            </div>
          </div>

          {/* Terms & Submit */}
          <div className="rounded-xl p-6 space-y-5" style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
            <label className="flex items-start gap-3 cursor-pointer">
              <Checkbox
                checked={watch("agreedToTerms")}
                onCheckedChange={(v) => setValue("agreedToTerms", !!v)}
                className="mt-0.5 shrink-0"
                style={{
                  width: "18px",
                  height: "18px",
                  border: watch("agreedToTerms")
                    ? "2px solid var(--color-spark-orange)"
                    : "2px solid rgba(255,255,255,0.5)",
                  background: watch("agreedToTerms") ? "var(--color-spark-orange)" : "transparent",
                  color: "#fff",
                }}
              />
              <span className="text-sm" style={{ color: "var(--color-muted-foreground)" }}>
                I agree to the Spark Interactive{" "}
                <span className="underline cursor-pointer" style={{ color: "var(--color-spark-orange)" }}>Partner Terms & Conditions</span>{" "}
                and understand that my application will be reviewed by the Spark Interactive team.
              </span>
            </label>
            {errors.agreedToTerms && <p className="text-xs text-red-400">{errors.agreedToTerms.message}</p>}

            <Button
              type="submit"
              disabled={submitMutation.isPending}
              className="w-full h-12 text-base font-semibold spark-gradient hover:opacity-90 transition-opacity text-white"
            >
              {submitMutation.isPending ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</span>
              ) : (
                <span className="flex items-center gap-2">Submit Application <ArrowRight className="w-4 h-4" /></span>
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* Footer */}
      <footer className="border-t py-6 mt-4" style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}>
        <div className="container text-center text-xs" style={{ color: "var(--color-muted)" }}>
          <p>© {new Date().getFullYear()} Spark Interactive. All rights reserved.</p>
          <p className="mt-1">
            Questions? Email us at{" "}
            <a href="mailto:partners@sparkinteractive.com" className="underline" style={{ color: "var(--color-spark-orange)" }}>partners@sparkinteractive.com</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
