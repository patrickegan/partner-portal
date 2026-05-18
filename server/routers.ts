import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createPartnerApplication,
  createPartner,
  createReferral,
  getPartnerApplicationById,
  getPartnerApplicationByEmail,
  getPartnerApplications,
  getAllPartners,
  getAllReferrals,
  getPartnerByUserId,
  getReferralsByPartnerId,
  updatePartnerApplicationStatus,
  updateReferralStatus,
  getAllEmailSettings,
  getEmailSettingByKey,
  upsertEmailSetting,
} from "./db";
import {
  sendApplicationConfirmation,
  sendAdminNewApplicationNotification,
  sendApprovalEmail,
  sendRejectionEmail,
  sendReferralConfirmation,
  sendAdminReferralNotification,
} from "./email";
import { notifyOwner } from "./_core/notification";

// ─── Admin middleware ─────────────────────────────────────────────────────────
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// ─── Partner middleware ───────────────────────────────────────────────────────
const partnerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  const partner = await getPartnerByUserId(ctx.user.id);
  if (!partner) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Active partner account required" });
  }
  return next({ ctx: { ...ctx, partner } });
});

// ─── Schemas ─────────────────────────────────────────────────────────────────
const partnerApplicationSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  companyName: z.string().min(1),
  websiteUrl: z.string().optional(),
  streetAddress: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  companySize: z.enum(["1-5", "6-20", "21-50", "51-200", "200+"]).optional(),
  industry: z.string().optional(),
  howHeard: z.string().optional(),
  partnerTypeReferral: z.boolean().default(false),
  partnerTypeReseller: z.boolean().default(false),
  whyPartner: z.string().optional(),
  worksWithAutoShops: z.enum(["yes", "no"]).optional(),
  autoShopCount: z.number().optional(),
  existingTechPlatforms: z.string().optional(),
  agreedToTerms: z.boolean(),
});

const referralSchema = z.object({
  businessName: z.string().min(1),
  contactFirstName: z.string().min(1),
  contactLastName: z.string().min(1),
  contactTitle: z.string().optional(),
  contactEmail: z.string().email(),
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

// ─── Routers ─────────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Partner Applications ──────────────────────────────────────────────────
  partnerApplications: router({
    submit: publicProcedure
      .input(partnerApplicationSchema)
      .mutation(async ({ input }) => {
        if (!input.agreedToTerms) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "You must agree to the partner terms" });
        }
        const id = await createPartnerApplication({
          ...input,
          partnerTypeReferral: input.partnerTypeReferral ? 1 : 0,
          partnerTypeReseller: input.partnerTypeReseller ? 1 : 0,
          agreedToTerms: input.agreedToTerms ? 1 : 0,
          status: "pending",
        });

        // Fire-and-forget emails — load DB settings first, fall back to hardcoded defaults
        getEmailSettingByKey("application_confirmation").then(settings =>
          sendApplicationConfirmation({
            firstName: input.firstName,
            lastName: input.lastName,
            email: input.email,
            companyName: input.companyName,
          }, settings ?? undefined)
        ).catch(console.error);

        sendAdminNewApplicationNotification({
          id,
          firstName: input.firstName,
          lastName: input.lastName,
          companyName: input.companyName,
          email: input.email,
          partnerTypeReferral: input.partnerTypeReferral ? 1 : 0,
          partnerTypeReseller: input.partnerTypeReseller ? 1 : 0,
        }).catch(console.error);

        notifyOwner({
          title: `New Partner Application: ${input.companyName}`,
          content: `${input.firstName} ${input.lastName} from ${input.companyName} has submitted a partner application.`,
        }).catch(console.error);

        return { success: true, id };
      }),

    list: adminProcedure
      .input(z.object({ status: z.enum(["pending", "approved", "rejected", "all"]).optional() }))
      .query(async ({ input }) => {
        const status = input.status === "all" || !input.status ? undefined : input.status;
        return getPartnerApplications(status);
      }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const app = await getPartnerApplicationById(input.id);
        if (!app) throw new TRPCError({ code: "NOT_FOUND" });
        return app;
      }),

    approve: adminProcedure
      .input(z.object({ id: z.number(), adminNotes: z.string().optional(), loginUrl: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const app = await getPartnerApplicationById(input.id);
        if (!app) throw new TRPCError({ code: "NOT_FOUND" });
        if (app.status !== "pending") throw new TRPCError({ code: "BAD_REQUEST", message: "Application is not pending" });

        await updatePartnerApplicationStatus(input.id, "approved", ctx.user.id, input.adminNotes);

        // Determine partner type
        let partnerType: "referral" | "reseller" | "both" = "referral";
        if (app.partnerTypeReferral && app.partnerTypeReseller) partnerType = "both";
        else if (app.partnerTypeReseller) partnerType = "reseller";

        // Partner record will be auto-created when the approved user logs in for the first time
        // (see partners.me which calls ensurePartnerOnLogin)
        getEmailSettingByKey("approval").then(settings =>
          sendApprovalEmail({
            firstName: app.firstName,
            email: app.email,
            companyName: app.companyName,
            loginUrl: input.loginUrl,
          }, settings ?? undefined)
        ).catch(console.error);

        return { success: true };
      }),

    reject: adminProcedure
      .input(z.object({ id: z.number(), adminNotes: z.string().optional(), customMessage: z.string().optional() }))
      .mutation(async ({ input, ctx }) => {
        const app = await getPartnerApplicationById(input.id);
        if (!app) throw new TRPCError({ code: "NOT_FOUND" });
        if (app.status !== "pending") throw new TRPCError({ code: "BAD_REQUEST", message: "Application is not pending" });

        await updatePartnerApplicationStatus(input.id, "rejected", ctx.user.id, input.adminNotes);

        getEmailSettingByKey("rejection").then(settings =>
          sendRejectionEmail({
            firstName: app.firstName,
            email: app.email,
            companyName: app.companyName,
            customMessage: input.customMessage,
          }, settings ?? undefined)
        ).catch(console.error);

        return { success: true };
      }),
  }),

  // ─── Partners ──────────────────────────────────────────────────────────────
  partners: router({
    me: protectedProcedure.query(async ({ ctx }) => {
      // Auto-provision partner record if user has an approved application matching their email
      const existing = await getPartnerByUserId(ctx.user.id);
      if (existing) return existing;

      if (ctx.user.email) {
        const approvedApp = await getPartnerApplicationByEmail(ctx.user.email);
        if (approvedApp) {
          let partnerType: "referral" | "reseller" | "both" = "referral";
          if (approvedApp.partnerTypeReferral && approvedApp.partnerTypeReseller) partnerType = "both";
          else if (approvedApp.partnerTypeReseller) partnerType = "reseller";

          await createPartner({
            userId: ctx.user.id,
            applicationId: approvedApp.id,
            companyName: approvedApp.companyName,
            partnerType,
            tier: "standard",
            status: "active",
          });
          return getPartnerByUserId(ctx.user.id);
        }
      }
      return null;
    }),

    ensurePartnerRecord: protectedProcedure
      .input(z.object({ applicationId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        // Called after OAuth login if user was approved — creates partner record if missing
        const existing = await getPartnerByUserId(ctx.user.id);
        if (existing) return existing;

        const app = await getPartnerApplicationById(input.applicationId);
        if (!app || app.status !== "approved") {
          throw new TRPCError({ code: "FORBIDDEN", message: "No approved application found" });
        }

        let partnerType: "referral" | "reseller" | "both" = "referral";
        if (app.partnerTypeReferral && app.partnerTypeReseller) partnerType = "both";
        else if (app.partnerTypeReseller) partnerType = "reseller";

        const id = await createPartner({
          userId: ctx.user.id,
          applicationId: input.applicationId,
          companyName: app.companyName,
          partnerType,
          tier: "standard",
          status: "active",
        });

        return getPartnerByUserId(ctx.user.id);
      }),

    list: adminProcedure.query(async () => {
      return getAllPartners();
    }),
  }),

  // ─── Referrals ─────────────────────────────────────────────────────────────
  referrals: router({
    submit: partnerProcedure
      .input(referralSchema)
      .mutation(async ({ input, ctx }) => {
        const id = await createReferral({
          ...input,
          partnerId: ctx.partner.id,
          submittedByUserId: ctx.user.id,
          estimatedDealValue: input.estimatedDealValue ?? undefined,
          estimatedCloseDate: input.estimatedCloseDate ? new Date(input.estimatedCloseDate) : undefined,
          status: "new",
        });

        getEmailSettingByKey("referral_confirmation").then(settings =>
          sendReferralConfirmation({
            firstName: ctx.user.name || "Partner",
            email: ctx.user.email || "",
            businessName: input.businessName,
            referralId: id,
          }, settings ?? undefined)
        ).catch(console.error);

        sendAdminReferralNotification({
          id,
          partnerName: ctx.user.name || "Unknown",
          partnerEmail: ctx.user.email || "",
          businessName: input.businessName,
          contactName: `${input.contactFirstName} ${input.contactLastName}`,
          productType: input.productType,
        }).catch(console.error);

        notifyOwner({
          title: `New Referral: ${input.businessName}`,
          content: `${ctx.user.name} submitted a referral for ${input.businessName} (${input.productType.replace(/_/g, " ")}).`,
        }).catch(console.error);

        return { success: true, id };
      }),

    myReferrals: partnerProcedure.query(async ({ ctx }) => {
      return getReferralsByPartnerId(ctx.partner.id);
    }),

    all: adminProcedure.query(async () => {
      return getAllReferrals();
    }),

    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["new", "in_review", "accepted", "closed_won", "closed_lost"]),
      }))
      .mutation(async ({ input }) => {
        await updateReferralStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  // ─── Email Settings ──────────────────────────────────────────────────────────
  emailSettings: router({
    list: adminProcedure.query(async () => {
      return getAllEmailSettings();
    }),

    getByKey: adminProcedure
      .input(z.object({ emailKey: z.string() }))
      .query(async ({ input }) => {
        const setting = await getEmailSettingByKey(input.emailKey);
        if (!setting) throw new TRPCError({ code: "NOT_FOUND" });
        return setting;
      }),

    update: adminProcedure
      .input(z.object({
        emailKey: z.string(),
        label: z.string().min(1),
        subject: z.string().min(1),
        bodyHtml: z.string().min(1),
        sigName: z.string().min(1),
        sigTitle: z.string().min(1),
        sigPhone: z.string().min(1),
        sigEmail: z.string().email(),
      }))
      .mutation(async ({ input }) => {
        await upsertEmailSetting(input);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
