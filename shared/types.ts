export type PlaceType = "city" | "cafe" | "landmark" | "nature" | "beach" | "museum" | "other";

export interface PlaceWithGoal {
  id: number;
  userId: number;
  name: string;
  description: string | null;
  country: string | null;
  city: string | null;
  placeType: PlaceType;
  isVisited: boolean;
  visitedAt: Date | null;
  imageUrl: string | null;
  costTransport: string | null;
  costAccommodation: string | null;
  costTickets: string | null;
  costOther: string | null;
  createdAt: Date;
  updatedAt: Date;
  savingsGoal?: {
    id: number;
    targetAmount: string;
    savedAmount: string;
    currency: string;
    isCompleted: boolean;
  } | null;
}

export interface DashboardStats {
  total: number;
  visited: number;
  planned: number;
  activeGoals: number;
  completedGoals: number;
}
