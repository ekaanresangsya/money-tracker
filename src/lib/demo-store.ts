import {
  DEMO_BUDGETS,
  DEMO_CATEGORIES,
  DEMO_USER_ID,
  buildDemoTransactions,
} from "@/lib/demo-data";
import type {
  Category,
  CategoryBudget,
  TransactionWithCategory,
  UserPreferences,
} from "@/types/database";

const TX_KEY = "money-tracker:demo-transactions";
const CAT_KEY = "money-tracker:demo-categories";
const PREF_KEY = "money-tracker:demo-preferences";
const BUDGET_KEY = "money-tracker:demo-budgets";

export function createDemoId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function isDemoUser(userId: string): boolean {
  return userId === DEMO_USER_ID;
}

export function getDemoCategories(): Category[] {
  try {
    const raw = window.localStorage.getItem(CAT_KEY);
    if (raw) return JSON.parse(raw) as Category[];
    window.localStorage.setItem(CAT_KEY, JSON.stringify(DEMO_CATEGORIES));
  } catch {
    // ignore
  }
  return DEMO_CATEGORIES;
}

export function saveDemoCategories(cats: Category[]): void {
  try {
    window.localStorage.setItem(CAT_KEY, JSON.stringify(cats));
  } catch {
    // ignore
  }
}

export function getDemoTransactions(): TransactionWithCategory[] {
  try {
    const raw = window.localStorage.getItem(TX_KEY);
    if (raw) return JSON.parse(raw) as TransactionWithCategory[];
    const seeded = buildDemoTransactions();
    window.localStorage.setItem(TX_KEY, JSON.stringify(seeded));
    return seeded;
  } catch {
    return buildDemoTransactions();
  }
}

export function saveDemoTransactions(txs: TransactionWithCategory[]): void {
  try {
    window.localStorage.setItem(TX_KEY, JSON.stringify(txs));
  } catch {
    // ignore
  }
}

export function getDemoPreferences(): UserPreferences {
  const defaults: UserPreferences = {
    last_period: "monthly",
    theme_preset: "amber",
    color_mode: "system",
    monthly_budget_limit: 3000000,
  };
  try {
    const raw = window.localStorage.getItem(PREF_KEY);
    if (raw) return { ...defaults, ...(JSON.parse(raw) as Partial<UserPreferences>) };
  } catch {
    // ignore
  }
  return defaults;
}

export function saveDemoPreferences(patch: Partial<UserPreferences>): void {
  try {
    const next = { ...getDemoPreferences(), ...patch };
    window.localStorage.setItem(PREF_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function getDemoBudgets(): CategoryBudget[] {
  try {
    const raw = window.localStorage.getItem(BUDGET_KEY);
    if (raw) return JSON.parse(raw) as CategoryBudget[];
    window.localStorage.setItem(BUDGET_KEY, JSON.stringify(DEMO_BUDGETS));
  } catch {
    // ignore
  }
  return DEMO_BUDGETS;
}

export function saveDemoBudgets(budgets: CategoryBudget[]): void {
  try {
    window.localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
  } catch {
    // ignore
  }
}
