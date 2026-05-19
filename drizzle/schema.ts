import {
  boolean,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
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

/**
 * Places table — stores all dream destinations and visited places.
 */
export const places = mysqlTable("places", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),
  placeType: mysqlEnum("placeType", [
    "city",
    "cafe",
    "landmark",
    "nature",
    "beach",
    "museum",
    "other",
  ])
    .default("city")
    .notNull(),
  isVisited: boolean("isVisited").default(false).notNull(),
  visitedAt: timestamp("visitedAt"),
  imageUrl: text("imageUrl"),
  // Estimated costs breakdown (in user's currency)
  costTransport: decimal("costTransport", { precision: 10, scale: 2 }).default("0"),
  costAccommodation: decimal("costAccommodation", { precision: 10, scale: 2 }).default("0"),
  costTickets: decimal("costTickets", { precision: 10, scale: 2 }).default("0"),
  costOther: decimal("costOther", { precision: 10, scale: 2 }).default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Place = typeof places.$inferSelect;
export type InsertPlace = typeof places.$inferInsert;

/**
 * Savings goals — one per place, tracks total target and current amount saved.
 */
export const savingsGoals = mysqlTable("savingsGoals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  placeId: int("placeId").notNull().unique(),
  targetAmount: decimal("targetAmount", { precision: 10, scale: 2 }).notNull(),
  savedAmount: decimal("savedAmount", { precision: 10, scale: 2 }).default("0").notNull(),
  currency: varchar("currency", { length: 3 }).default("RUB").notNull(),
  isCompleted: boolean("isCompleted").default(false).notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SavingsGoal = typeof savingsGoals.$inferSelect;
export type InsertSavingsGoal = typeof savingsGoals.$inferInsert;

/**
 * Savings entries — individual deposits/contributions toward a goal.
 */
export const savingsEntries = mysqlTable("savingsEntries", {
  id: int("id").autoincrement().primaryKey(),
  goalId: int("goalId").notNull(),
  userId: int("userId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  note: varchar("note", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SavingsEntry = typeof savingsEntries.$inferSelect;
export type InsertSavingsEntry = typeof savingsEntries.$inferInsert;
