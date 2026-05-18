import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Mock DB and email modules ────────────────────────────────────────────────
vi.mock("./db", () => ({
  createPartnerApplication: vi.fn().mockResolvedValue(42),
  getPartnerApplicationById: vi.fn().mockResolvedValue({
    id: 42,
    firstName: "Jane",
    lastName: "Smith",
    email: "jane@acme.com",
    phone: "555-1234",
    companyName: "Acme Marketing",
    websiteUrl: null,
    streetAddress: null,
    city: null,
    state: null,
    zip: null,
    companySize: null,
    industry: null,
    howHeard: null,
    partnerTypeReferral: 1,
    partnerTypeReseller: 0,
    whyPartner: "Great opportunity",
    worksWithAutoShops: "yes",
    autoShopCount: 5,
    existingTechPlatforms: null,
    agreedToTerms: 1,
    status: "pending",
    adminNotes: null,
    reviewedBy: null,
    reviewedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getPartnerApplications: vi.fn().mockResolvedValue([]),
  updatePartnerApplicationStatus: vi.fn().mockResolvedValue(undefined),
  createPartner: vi.fn().mockResolvedValue(1),
  getPartnerByUserId: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    applicationId: 42,
    companyName: "Acme Marketing",
    partnerType: "referral",
    tier: "standard",
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getPartnerById: vi.fn().mockResolvedValue(null),
  getAllPartners: vi.fn().mockResolvedValue([]),
  createReferral: vi.fn().mockResolvedValue(99),
  getReferralsByPartnerId: vi.fn().mockResolvedValue([]),
  getAllReferrals: vi.fn().mockResolvedValue([]),
  updateReferralStatus: vi.fn().mockResolvedValue(undefined),
  getEmailSettingByKey: vi.fn().mockResolvedValue(null),
  getEmailSettings: vi.fn().mockResolvedValue([]),
  upsertEmailSetting: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./email", () => ({
  sendApplicationConfirmation: vi.fn().mockResolvedValue(undefined),
  sendAdminNewApplicationNotification: vi.fn().mockResolvedValue(undefined),
  sendApprovalEmail: vi.fn().mockResolvedValue(undefined),
  sendRejectionEmail: vi.fn().mockResolvedValue(undefined),
  sendReferralConfirmation: vi.fn().mockResolvedValue(undefined),
  sendAdminReferralNotification: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// ─── Context helpers ──────────────────────────────────────────────────────────
function makePublicCtx(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function makeUserCtx(overrides: Partial<NonNullable<TrpcContext["user"]>> = {}): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "user-open-id",
      name: "Jane Smith",
      email: "jane@acme.com",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
      ...overrides,
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function makeAdminCtx(): TrpcContext {
  return makeUserCtx({ id: 99, openId: "admin-open-id", role: "admin" });
}

// ─── Tests ────────────────────────────────────────────────────────────────────
describe("partnerApplications.submit", () => {
  it("creates an application and returns success with id", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    const result = await caller.partnerApplications.submit({
      firstName: "Jane",
      lastName: "Smith",
      email: "jane@acme.com",
      phone: "555-1234",
      companyName: "Acme Marketing",
      partnerTypeReferral: true,
      partnerTypeReseller: false,
      agreedToTerms: true,
    });
    expect(result.success).toBe(true);
    expect(result.id).toBe(42);
  });

  it("throws BAD_REQUEST when terms not agreed", async () => {
    const caller = appRouter.createCaller(makePublicCtx());
    await expect(
      caller.partnerApplications.submit({
        firstName: "Jane",
        lastName: "Smith",
        email: "jane@acme.com",
        phone: "555-1234",
        companyName: "Acme Marketing",
        partnerTypeReferral: true,
        partnerTypeReseller: false,
        agreedToTerms: false,
      })
    ).rejects.toThrow("You must agree to the partner terms");
  });
});

describe("partnerApplications.list (admin only)", () => {
  it("returns applications for admin", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.partnerApplications.list({ status: "all" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("throws FORBIDDEN for non-admin", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    await expect(caller.partnerApplications.list({ status: "all" })).rejects.toThrow();
  });
});

describe("partnerApplications.approve (admin only)", () => {
  it("approves an application successfully", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.partnerApplications.approve({
      id: 42,
      loginUrl: "https://partner.sparkinteractive.com/dashboard",
    });
    expect(result.success).toBe(true);
  });
});

describe("partnerApplications.reject (admin only)", () => {
  it("rejects an application successfully", async () => {
    const caller = appRouter.createCaller(makeAdminCtx());
    const result = await caller.partnerApplications.reject({
      id: 42,
      adminNotes: "Not a good fit at this time.",
    });
    expect(result.success).toBe(true);
  });
});

describe("referrals.submit (partner only)", () => {
  it("submits a referral for an active partner", async () => {
    const caller = appRouter.createCaller(makeUserCtx());
    const result = await caller.referrals.submit({
      businessName: "Bob's Auto Repair",
      contactFirstName: "Bob",
      contactLastName: "Jones",
      contactEmail: "bob@bobs.com",
      productType: "direct_mail",
      estimatedMailVolume: 5000,
      estimatedDealValue: "12000",
      levelOfInterest: "hot",
    });
    expect(result.success).toBe(true);
    expect(result.id).toBe(99);
  });
});

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const ctx = makeUserCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});
