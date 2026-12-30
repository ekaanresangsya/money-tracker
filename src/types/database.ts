export type TransactionType = "expense" | "income";

export type PeriodFilter = "daily" | "weekly" | "monthly" | "yearly";

export type ThemePreset = "amber" | "ocean" | "forest" | "berry";

export type ColorMode = "light" | "dark" | "system";

export interface UserPreferences {
  last_period: PeriodFilter;
  theme_preset: ThemePreset;
  color_mode: ColorMode;
  monthly_budget_limit: number | null;
}

export interface CategoryBudget {
  id: string;
  user_id: string;
  category_id: string;
  monthly_limit: number;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  parent_id: string | null;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  occurred_at: string;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface TransactionWithCategory extends Transaction {
  category: Pick<
    Category,
    "id" | "parent_id" | "name" | "color" | "icon" | "type"
  > | null;
}
