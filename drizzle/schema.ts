import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  date,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Partner Applications ────────────────────────────────────────────────────
export const partnerApplications = mysqlTable("partner_applications", {
  id: int("id").autoincrement().primaryKey(),
  // Contact info
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  // Company info
  companyName: varchar("companyName", { length: 200 }).notNull(),
  websiteUrl: varchar("websiteUrl", { length: 500 }),
  streetAddress: varchar("streetAddress", { length: 300 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zip: varchar("zip", { length: 20 }),
  companySize: mysqlEnum("companySize", ["1-5", "6-20", "21-50", "51-200", "200+"]),
  industry: varchar("industry", { length: 200 }),
  // Partnership details
  howHeard: varchar("howHeard", { length: 300 }),
  partnerTypeReferral: int("partnerTypeReferral").default(0).notNull(),
  partnerTypeReseller: int("partnerTypeReseller").default(0).notNull(),
  whyPartner: text("whyPartner"),
  worksWithAutoShops: mysqlEnum("worksWithAutoShops", ["yes", "no"]),
  autoShopCount: int("autoShopCount"),
  existingTechPlatforms: text("existingTechPlatforms"),
  agreedToTerms: int("agreedToTerms").default(0).notNull(),
  // Status & admin
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  adminNotes: text("adminNotes"),
  reviewedBy: int("reviewedBy"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PartnerApplication = typeof partnerApplications.$inferSelect;
export type InsertPartnerApplication = typeof partnerApplications.$inferInsert;

// ─── Partners (approved) ─────────────────────────────────────────────────────
export const partners = mysqlTable("partners", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  applicationId: int("applicationId").notNull(),
  companyName: varchar("companyName", { length: 200 }).notNull(),
  partnerType: mysqlEnum("partnerType", ["referral", "reseller", "both"]).default("referral").notNull(),
  tier: mysqlEnum("tier", ["standard", "silver", "gold", "platinum"]).default("standard").notNull(),
  status: mysqlEnum("status", ["active", "inactive", "suspended"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Partner = typeof partners.$inferSelect;
export type InsertPartner = typeof partners.$inferInsert;

// ─── Referrals ───────────────────────────────────────────────────────────────
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  partnerId: int("partnerId").notNull(),
  submittedByUserId: int("submittedByUserId").notNull(),
  // Business info
  businessName: varchar("businessName", { length: 200 }).notNull(),
  contactFirstName: varchar("contactFirstName", { length: 100 }).notNull(),
  contactLastName: varchar("contactLastName", { length: 100 }).notNull(),
  contactTitle: varchar("contactTitle", { length: 100 }),
  contactEmail: varchar("contactEmail", { length: 320 }).notNull(),
  contactCellPhone: varchar("contactCellPhone", { length: 30 }),
  contactOfficePhone: varchar("contactOfficePhone", { length: 30 }),
  streetAddress: varchar("streetAddress", { length: 300 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  zip: varchar("zip", { length: 20 }),
  // Product interest
  productType: mysqlEnum("productType", ["direct_mail", "video_marketing", "social_media", "website", "other"]).notNull(),
  // Direct mail specific
  estimatedMailVolume: int("estimatedMailVolume"),
  estimatedDealValue: decimal("estimatedDealValue", { precision: 10, scale: 2 }),
  estimatedCloseDate: date("estimatedCloseDate"),
  levelOfInterest: mysqlEnum("levelOfInterest", ["hot", "warm", "cold"]),
  // Notes & status
  notes: text("notes"),
  status: mysqlEnum("status", ["new", "in_review", "accepted", "closed_won", "closed_lost"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

// ─── Email Settings ──────────────────────────────────────────────────────────
// One row per email type. Admins can edit subject, body, and signature fields.
export const emailSettings = mysqlTable("email_settings", {
  id: int("id").autoincrement().primaryKey(),
  // Unique key identifying the email type, e.g. "application_confirmation"
  emailKey: varchar("emailKey", { length: 100 }).notNull().unique(),
  label: varchar("label", { length: 200 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  // Body supports {{firstName}}, {{companyName}}, {{loginUrl}} placeholders
  bodyHtml: text("bodyHtml").notNull(),
  // Signature fields
  sigName: varchar("sigName", { length: 200 }).notNull(),
  sigTitle: varchar("sigTitle", { length: 200 }).notNull(),
  sigPhone: varchar("sigPhone", { length: 50 }).notNull(),
  sigEmail: varchar("sigEmail", { length: 320 }).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailSetting = typeof emailSettings.$inferSelect;
export type InsertEmailSetting = typeof emailSettings.$inferInsert;
