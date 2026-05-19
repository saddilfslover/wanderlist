import { relations } from "drizzle-orm";
import { users, places, savingsGoals, savingsEntries } from "./schema";

export const usersRelations = relations(users, ({ many }) => ({
  places: many(places),
  savingsGoals: many(savingsGoals),
  savingsEntries: many(savingsEntries),
}));

export const placesRelations = relations(places, ({ one }) => ({
  user: one(users, {
    fields: [places.userId],
    references: [users.id],
  }),
  savingsGoal: one(savingsGoals, {
    fields: [places.id],
    references: [savingsGoals.placeId],
  }),
}));

export const savingsGoalsRelations = relations(savingsGoals, ({ one, many }) => ({
  user: one(users, {
    fields: [savingsGoals.userId],
    references: [users.id],
  }),
  place: one(places, {
    fields: [savingsGoals.placeId],
    references: [places.id],
  }),
  entries: many(savingsEntries),
}));

export const savingsEntriesRelations = relations(savingsEntries, ({ one }) => ({
  goal: one(savingsGoals, {
    fields: [savingsEntries.goalId],
    references: [savingsGoals.id],
  }),
  user: one(users, {
    fields: [savingsEntries.userId],
    references: [users.id],
  }),
}));
