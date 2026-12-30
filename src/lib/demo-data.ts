import type {
  Category,
  CategoryBudget,
  TransactionWithCategory,
} from "@/types/database";

const NOW_ISO = new Date().toISOString();

export const DEMO_USER_ID = "demo-user";

export const DEMO_BUDGETS: CategoryBudget[] = [
  { id: "demo-bgt-makan", user_id: DEMO_USER_ID, category_id: "demo-cat-makan", monthly_limit: 1000000, updated_at: NOW_ISO },
  { id: "demo-bgt-transport", user_id: DEMO_USER_ID, category_id: "demo-cat-transport", monthly_limit: 300000, updated_at: NOW_ISO },
  { id: "demo-bgt-tagihan", user_id: DEMO_USER_ID, category_id: "demo-cat-tagihan", monthly_limit: 650000, updated_at: NOW_ISO },
];

export const DEMO_CATEGORIES: Category[] = [
  { id: "demo-cat-makan", user_id: DEMO_USER_ID, parent_id: null, name: "Makanan & Minuman", type: "expense", color: "#f97316", icon: "utensils", created_at: NOW_ISO },
  { id: "demo-sub-makan-berat", user_id: DEMO_USER_ID, parent_id: "demo-cat-makan", name: "Makan Berat", type: "expense", color: "#f97316", icon: "utensils", created_at: NOW_ISO },
  { id: "demo-sub-kopi", user_id: DEMO_USER_ID, parent_id: "demo-cat-makan", name: "Kopi & Snack", type: "expense", color: "#f97316", icon: "utensils", created_at: NOW_ISO },

  { id: "demo-cat-transport", user_id: DEMO_USER_ID, parent_id: null, name: "Transportasi", type: "expense", color: "#3b82f6", icon: "car", created_at: NOW_ISO },
  { id: "demo-sub-bensin", user_id: DEMO_USER_ID, parent_id: "demo-cat-transport", name: "Bensin & Tol", type: "expense", color: "#3b82f6", icon: "car", created_at: NOW_ISO },
  { id: "demo-sub-parkir", user_id: DEMO_USER_ID, parent_id: "demo-cat-transport", name: "Parkir", type: "expense", color: "#3b82f6", icon: "car", created_at: NOW_ISO },

  { id: "demo-cat-belanja", user_id: DEMO_USER_ID, parent_id: null, name: "Belanja", type: "expense", color: "#ec4899", icon: "shopping-bag", created_at: NOW_ISO },
  { id: "demo-sub-harian", user_id: DEMO_USER_ID, parent_id: "demo-cat-belanja", name: "Kebutuhan Harian", type: "expense", color: "#ec4899", icon: "shopping-bag", created_at: NOW_ISO },

  { id: "demo-cat-tagihan", user_id: DEMO_USER_ID, parent_id: null, name: "Tagihan & Utilitas", type: "expense", color: "#eab308", icon: "receipt", created_at: NOW_ISO },
  { id: "demo-sub-internet", user_id: DEMO_USER_ID, parent_id: "demo-cat-tagihan", name: "Internet & Pulsa", type: "expense", color: "#eab308", icon: "receipt", created_at: NOW_ISO },
  { id: "demo-sub-listrik", user_id: DEMO_USER_ID, parent_id: "demo-cat-tagihan", name: "Listrik & Air", type: "expense", color: "#eab308", icon: "receipt", created_at: NOW_ISO },

  { id: "demo-cat-hiburan", user_id: DEMO_USER_ID, parent_id: null, name: "Hiburan", type: "expense", color: "#8b5cf6", icon: "film", created_at: NOW_ISO },

  { id: "demo-cat-gaji", user_id: DEMO_USER_ID, parent_id: null, name: "Gaji", type: "income", color: "#0f766e", icon: "wallet", created_at: NOW_ISO },
  { id: "demo-cat-freelance", user_id: DEMO_USER_ID, parent_id: null, name: "Freelance", type: "income", color: "#06b6d4", icon: "laptop", created_at: NOW_ISO },
];

export function buildDemoTransactions(): TransactionWithCategory[] {
  const now = new Date();
  const daysAgo = (days: number, hour: number, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const catMap = new Map(DEMO_CATEGORIES.map((c) => [c.id, c]));
  const makeTx = (
    id: string,
    catId: string,
    type: "expense" | "income",
    amount: number,
    occurredAt: string,
    note: string
  ): TransactionWithCategory => {
    const c = catMap.get(catId) ?? null;
    return {
      id,
      user_id: DEMO_USER_ID,
      category_id: catId,
      type,
      amount,
      occurred_at: occurredAt,
      note,
      created_at: occurredAt,
      updated_at: occurredAt,
      category: c
        ? {
            id: c.id,
            parent_id: c.parent_id,
            name: c.name,
            color: c.color,
            icon: c.icon,
            type: c.type,
          }
        : null,
    };
  };

  return [
    makeTx("demo-tx-1", "demo-cat-gaji", "income", 6500000, daysAgo(15, 9, 0), "Gaji bulanan"),
    makeTx("demo-tx-2", "demo-cat-freelance", "income", 1250000, daysAgo(4, 14, 30), "Project landing page"),
    makeTx("demo-tx-3", "demo-sub-listrik", "expense", 385000, daysAgo(10, 10, 15), "Token listrik bulanan"),
    makeTx("demo-tx-4", "demo-sub-internet", "expense", 320000, daysAgo(8, 11, 0), "Tagihan WiFi rumah"),
    makeTx("demo-tx-5", "demo-sub-harian", "expense", 175000, daysAgo(5, 16, 45), "Sabun, tisu, dan kebutuhan dapur"),
    makeTx("demo-tx-6", "demo-sub-bensin", "expense", 150000, daysAgo(3, 8, 20), "Isi bensin penuh"),
    makeTx("demo-tx-7", "demo-cat-hiburan", "expense", 119000, daysAgo(2, 20, 10), "Langganan streaming"),
    makeTx("demo-tx-8", "demo-sub-makan-berat", "expense", 42000, daysAgo(1, 12, 30), "Makan siang ayam bakar"),
    makeTx("demo-tx-9", "demo-sub-kopi", "expense", 28000, daysAgo(0, 9, 15), "Es kopi susu pagi"),
    makeTx("demo-tx-10", "demo-sub-parkir", "expense", 5000, daysAgo(0, 12, 40), "Parkir minimarket"),
  ];
}
