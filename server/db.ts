import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  partnerApplications,
  InsertPartnerApplication,
  partners,
  InsertPartner,
  referrals,
  InsertReferral,
  emailSettings,
  InsertEmailSetting,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Partner Applications ────────────────────────────────────────────────────

export async function createPartnerApplication(data: InsertPartnerApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(partnerApplications).values(data);
  return result[0].insertId as number;
}

export async function getPartnerApplications(status?: "pending" | "approved" | "rejected") {
  const db = await getDb();
  if (!db) return [];
  if (status) {
    return db.select().from(partnerApplications).where(eq(partnerApplications.status, status)).orderBy(desc(partnerApplications.createdAt));
  }
  return db.select().from(partnerApplications).orderBy(desc(partnerApplications.createdAt));
}

export async function getPartnerApplicationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(partnerApplications).where(eq(partnerApplications.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePartnerApplicationStatus(
  id: number,
  status: "approved" | "rejected",
  reviewedBy: number,
  adminNotes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(partnerApplications)
    .set({ status, reviewedBy, adminNotes: adminNotes ?? null, reviewedAt: new Date() })
    .where(eq(partnerApplications.id, id));
}

// ─── Partners ────────────────────────────────────────────────────────────────

export async function createPartner(data: InsertPartner) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(partners).values(data);
  return result[0].insertId as number;
}

export async function getPartnerByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(partners).where(eq(partners.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPartnerApplicationByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(partnerApplications).where(and(eq(partnerApplications.email, email), eq(partnerApplications.status, "approved"))).orderBy(desc(partnerApplications.createdAt)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPartnerById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(partners).where(eq(partners.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllPartners() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(partners).orderBy(desc(partners.createdAt));
}

// ─── Referrals ───────────────────────────────────────────────────────────────

export async function createReferral(data: InsertReferral) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(referrals).values(data);
  return result[0].insertId as number;
}

export async function getReferralsByPartnerId(partnerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(referrals).where(eq(referrals.partnerId, partnerId)).orderBy(desc(referrals.createdAt));
}

export async function getAllReferrals() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(referrals).orderBy(desc(referrals.createdAt));
}

export async function updateReferralStatus(
  id: number,
  status: "new" | "in_review" | "accepted" | "closed_won" | "closed_lost"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(referrals).set({ status }).where(eq(referrals.id, id));
}

// ─── Email Settings ──────────────────────────────────────────────────────────

export async function getAllEmailSettings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(emailSettings).orderBy(emailSettings.emailKey);
}

export async function getEmailSettingByKey(emailKey: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(emailSettings).where(eq(emailSettings.emailKey, emailKey)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertEmailSetting(data: InsertEmailSetting) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .insert(emailSettings)
    .values(data)
    .onDuplicateKeyUpdate({
      set: {
        label: data.label,
        subject: data.subject,
        bodyHtml: data.bodyHtml,
        sigName: data.sigName,
        sigTitle: data.sigTitle,
        sigPhone: data.sigPhone,
        sigEmail: data.sigEmail,
      },
    });
}
