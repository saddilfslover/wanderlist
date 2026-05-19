import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "./_core/db";
import {
  places,
  savingsEntries,
  savingsGoals,
  type InsertPlace,
  type InsertSavingsEntry,
  type InsertSavingsGoal,
} from "../drizzle/schema";

// ─── Places ──────────────────────────────────────────────────────────────────

export async function getUserPlaces(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(places)
    .where(eq(places.userId, userId))
    .orderBy(desc(places.createdAt));
}

export async function getPlaceById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(places)
    .where(and(eq(places.id, id), eq(places.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}

export async function createPlace(data: InsertPlace) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(places).values(data);
  return result[0].insertId;
}

export async function updatePlace(id: number, userId: number, data: Partial<InsertPlace>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(places)
    .set(data)
    .where(and(eq(places.id, id), eq(places.userId, userId)));
}

export async function deletePlace(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Delete related savings data first
  const goal = await getSavingsGoalByPlaceId(id, userId);
  if (goal) {
    await db.delete(savingsEntries).where(eq(savingsEntries.goalId, goal.id));
    await db.delete(savingsGoals).where(eq(savingsGoals.id, goal.id));
  }
  await db.delete(places).where(and(eq(places.id, id), eq(places.userId, userId)));
}

export async function togglePlaceVisited(id: number, userId: number, isVisited: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(places)
    .set({
      isVisited,
      visitedAt: isVisited ? new Date() : null,
    })
    .where(and(eq(places.id, id), eq(places.userId, userId)));
}

// ─── Savings Goals ────────────────────────────────────────────────────────────

export async function getSavingsGoalByPlaceId(placeId: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(savingsGoals)
    .where(and(eq(savingsGoals.placeId, placeId), eq(savingsGoals.userId, userId)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getActiveSavingsGoals(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(savingsGoals)
    .where(and(eq(savingsGoals.userId, userId), eq(savingsGoals.isCompleted, false)))
    .orderBy(desc(savingsGoals.updatedAt));
}

export async function upsertSavingsGoal(data: InsertSavingsGoal) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getSavingsGoalByPlaceId(data.placeId as number, data.userId as number);
  if (existing) {
    await db
      .update(savingsGoals)
      .set({ targetAmount: data.targetAmount, currency: data.currency })
      .where(eq(savingsGoals.id, existing.id));
    return existing.id;
  }
  const result = await db.insert(savingsGoals).values(data);
  return result[0].insertId;
}

export async function addSavingsEntry(data: InsertSavingsEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Insert the entry
  const result = await db.insert(savingsEntries).values(data);
  const entryId = result[0].insertId;

  // Update the goal's savedAmount
  const newSaved = await db
    .select({ total: sql<string>`SUM(amount)` })
    .from(savingsEntries)
    .where(eq(savingsEntries.goalId, data.goalId as number));

  const totalSaved = parseFloat(newSaved[0]?.total ?? "0");

  const goal = await db
    .select()
    .from(savingsGoals)
    .where(eq(savingsGoals.id, data.goalId as number))
    .limit(1);

  if (goal[0]) {
    const target = parseFloat(goal[0].targetAmount as string);
    const isCompleted = totalSaved >= target;
    await db
      .update(savingsGoals)
      .set({
        savedAmount: totalSaved.toFixed(2),
        isCompleted,
        completedAt: isCompleted && !goal[0].isCompleted ? new Date() : goal[0].completedAt,
      })
      .where(eq(savingsGoals.id, data.goalId as number));
  }

  return { entryId, totalSaved };
}

export async function getSavingsEntries(goalId: number, userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(savingsEntries)
    .where(and(eq(savingsEntries.goalId, goalId), eq(savingsEntries.userId, userId)))
    .orderBy(desc(savingsEntries.createdAt));
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export async function getDashboardStats(userId: number) {
  const db = await getDb();
  if (!db) return { total: 0, visited: 0, planned: 0, activeGoals: 0, completedGoals: 0 };

  const allPlaces = await db
    .select({ isVisited: places.isVisited })
    .from(places)
    .where(eq(places.userId, userId));

  const total = allPlaces.length;
  const visited = allPlaces.filter((p) => p.isVisited).length;
  const planned = total - visited;

  const goals = await db
    .select({ isCompleted: savingsGoals.isCompleted })
    .from(savingsGoals)
    .where(eq(savingsGoals.userId, userId));

  const activeGoals = goals.filter((g) => !g.isCompleted).length;
  const completedGoals = goals.filter((g) => g.isCompleted).length;

  return { total, visited, planned, activeGoals, completedGoals };
}

// ─── User Management (required by _core/sdk.ts) ───────────────────────────────

import { users, type InsertUser } from "../drizzle/schema";

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return rows[0] ?? null;
}

export async function upsertUser(data: Partial<InsertUser> & { openId: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getUserByOpenId(data.openId);
  if (existing) {
    const { openId: _openId, ...updateData } = data;
    if (Object.keys(updateData).length > 0) {
      await db
        .update(users)
        .set(updateData)
        .where(eq(users.openId, data.openId));
    }
    return existing.id;
  }
  const result = await db.insert(users).values({
    openId: data.openId,
    name: data.name ?? null,
    email: data.email ?? null,
    loginMethod: data.loginMethod ?? null,
    lastSignedIn: data.lastSignedIn ?? new Date(),
  });
  return result[0].insertId;
}
