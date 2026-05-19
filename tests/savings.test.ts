import { describe, it, expect } from "vitest";

// ─── Savings Calculator Logic ─────────────────────────────────────────────────

function calculateProgress(savedAmount: number, targetAmount: number): number {
  if (targetAmount <= 0) return 0;
  return Math.min(1, savedAmount / targetAmount);
}

function calculateRemaining(savedAmount: number, targetAmount: number): number {
  return Math.max(0, targetAmount - savedAmount);
}

function isGoalCompleted(savedAmount: number, targetAmount: number): boolean {
  return targetAmount > 0 && savedAmount >= targetAmount;
}

function formatCurrency(amount: number, currency = "RUB"): string {
  const symbol = currency === "RUB" ? "₽" : currency === "USD" ? "$" : currency === "EUR" ? "€" : currency;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}М ${symbol}`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}К ${symbol}`;
  return `${amount.toFixed(0)} ${symbol}`;
}

function calculateTotalCost(
  transport: number,
  accommodation: number,
  tickets: number,
  other: number
): number {
  return transport + accommodation + tickets + other;
}

describe("Savings Calculator", () => {
  describe("calculateProgress", () => {
    it("returns 0 when nothing saved", () => {
      expect(calculateProgress(0, 100_000)).toBe(0);
    });

    it("returns 0.5 at 50% progress", () => {
      expect(calculateProgress(50_000, 100_000)).toBe(0.5);
    });

    it("returns 1 when goal is exactly met", () => {
      expect(calculateProgress(100_000, 100_000)).toBe(1);
    });

    it("caps at 1 when over-saved", () => {
      expect(calculateProgress(150_000, 100_000)).toBe(1);
    });

    it("returns 0 for zero target", () => {
      expect(calculateProgress(50_000, 0)).toBe(0);
    });
  });

  describe("calculateRemaining", () => {
    it("returns full target when nothing saved", () => {
      expect(calculateRemaining(0, 100_000)).toBe(100_000);
    });

    it("returns correct remaining amount", () => {
      expect(calculateRemaining(30_000, 100_000)).toBe(70_000);
    });

    it("returns 0 when goal is met", () => {
      expect(calculateRemaining(100_000, 100_000)).toBe(0);
    });

    it("returns 0 when over-saved", () => {
      expect(calculateRemaining(120_000, 100_000)).toBe(0);
    });
  });

  describe("isGoalCompleted", () => {
    it("returns false when not enough saved", () => {
      expect(isGoalCompleted(50_000, 100_000)).toBe(false);
    });

    it("returns true when exactly at target", () => {
      expect(isGoalCompleted(100_000, 100_000)).toBe(true);
    });

    it("returns true when over target", () => {
      expect(isGoalCompleted(110_000, 100_000)).toBe(true);
    });

    it("returns false for zero target", () => {
      expect(isGoalCompleted(50_000, 0)).toBe(false);
    });
  });

  describe("formatCurrency", () => {
    it("formats small amounts", () => {
      expect(formatCurrency(500)).toBe("500 ₽");
    });

    it("formats thousands with К suffix", () => {
      expect(formatCurrency(15_000)).toBe("15К ₽");
    });

    it("formats millions with М suffix", () => {
      expect(formatCurrency(1_500_000)).toBe("1.5М ₽");
    });

    it("formats USD correctly", () => {
      expect(formatCurrency(1_000, "USD")).toBe("1К $");
    });

    it("formats EUR correctly", () => {
      expect(formatCurrency(500, "EUR")).toBe("500 €");
    });
  });

  describe("calculateTotalCost", () => {
    it("sums all cost categories", () => {
      expect(calculateTotalCost(20_000, 30_000, 5_000, 10_000)).toBe(65_000);
    });

    it("handles zero values", () => {
      expect(calculateTotalCost(0, 0, 0, 0)).toBe(0);
    });

    it("handles partial values", () => {
      expect(calculateTotalCost(50_000, 0, 0, 0)).toBe(50_000);
    });
  });
});

describe("Place Type Labels", () => {
  const PLACE_TYPE_LABELS: Record<string, string> = {
    city: "Город",
    cafe: "Кафе",
    landmark: "Достопримечательность",
    nature: "Природа",
    beach: "Пляж",
    museum: "Музей",
    other: "Другое",
  };

  it("has all required place types", () => {
    const required = ["city", "cafe", "landmark", "nature", "beach", "museum", "other"];
    required.forEach((type) => {
      expect(PLACE_TYPE_LABELS[type]).toBeDefined();
    });
  });

  it("returns Russian labels", () => {
    expect(PLACE_TYPE_LABELS["city"]).toBe("Город");
    expect(PLACE_TYPE_LABELS["cafe"]).toBe("Кафе");
    expect(PLACE_TYPE_LABELS["museum"]).toBe("Музей");
  });
});
