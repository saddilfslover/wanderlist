import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import * as db from "./db";

const placeTypeEnum = z.enum(["city", "cafe", "landmark", "nature", "beach", "museum", "other"]);

export const appRouter = router({
  health: publicProcedure.query(() => ({ status: "ok" })),

  // ─── Places ────────────────────────────────────────────────────────────────
  places: router({
    list: protectedProcedure.query(({ ctx }) => {
      return db.getUserPlaces(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) => {
        return db.getPlaceById(input.id, ctx.user.id);
      }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1).max(255),
          description: z.string().max(2000).optional(),
          country: z.string().max(100).optional(),
          city: z.string().max(100).optional(),
          placeType: placeTypeEnum.default("city"),
          costTransport: z.number().min(0).default(0),
          costAccommodation: z.number().min(0).default(0),
          costTickets: z.number().min(0).default(0),
          costOther: z.number().min(0).default(0),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.createPlace({
          userId: ctx.user.id,
          name: input.name,
          description: input.description,
          country: input.country,
          city: input.city,
          placeType: input.placeType,
          costTransport: input.costTransport.toFixed(2),
          costAccommodation: input.costAccommodation.toFixed(2),
          costTickets: input.costTickets.toFixed(2),
          costOther: input.costOther.toFixed(2),
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).max(255).optional(),
          description: z.string().max(2000).optional(),
          country: z.string().max(100).optional(),
          city: z.string().max(100).optional(),
          placeType: placeTypeEnum.optional(),
          costTransport: z.number().min(0).optional(),
          costAccommodation: z.number().min(0).optional(),
          costTickets: z.number().min(0).optional(),
          costOther: z.number().min(0).optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const { id, ...data } = input;
        const updateData: Record<string, unknown> = { ...data };
        if (data.costTransport !== undefined) updateData.costTransport = data.costTransport.toFixed(2);
        if (data.costAccommodation !== undefined) updateData.costAccommodation = data.costAccommodation.toFixed(2);
        if (data.costTickets !== undefined) updateData.costTickets = data.costTickets.toFixed(2);
        if (data.costOther !== undefined) updateData.costOther = data.costOther.toFixed(2);
        return db.updatePlace(id, ctx.user.id, updateData);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) => {
        return db.deletePlace(input.id, ctx.user.id);
      }),

    toggleVisited: protectedProcedure
      .input(z.object({ id: z.number(), isVisited: z.boolean() }))
      .mutation(({ ctx, input }) => {
        return db.togglePlaceVisited(input.id, ctx.user.id, input.isVisited);
      }),
  }),

  // ─── Savings ───────────────────────────────────────────────────────────────
  savings: router({
    getGoalByPlace: protectedProcedure
      .input(z.object({ placeId: z.number() }))
      .query(({ ctx, input }) => {
        return db.getSavingsGoalByPlaceId(input.placeId, ctx.user.id);
      }),

    getActiveGoals: protectedProcedure.query(({ ctx }) => {
      return db.getActiveSavingsGoals(ctx.user.id);
    }),

    upsertGoal: protectedProcedure
      .input(
        z.object({
          placeId: z.number(),
          targetAmount: z.number().min(1),
          currency: z.string().length(3).default("RUB"),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.upsertSavingsGoal({
          userId: ctx.user.id,
          placeId: input.placeId,
          targetAmount: input.targetAmount.toFixed(2),
          currency: input.currency,
        });
      }),

    addEntry: protectedProcedure
      .input(
        z.object({
          goalId: z.number(),
          amount: z.number().min(0.01),
          note: z.string().max(500).optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.addSavingsEntry({
          goalId: input.goalId,
          userId: ctx.user.id,
          amount: input.amount.toFixed(2),
          note: input.note,
        });
      }),

    getEntries: protectedProcedure
      .input(z.object({ goalId: z.number() }))
      .query(({ ctx, input }) => {
        return db.getSavingsEntries(input.goalId, ctx.user.id);
      }),
  }),

  // ─── Dashboard ─────────────────────────────────────────────────────────────
  dashboard: router({
    getStats: protectedProcedure.query(({ ctx }) => {
      return db.getDashboardStats(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
