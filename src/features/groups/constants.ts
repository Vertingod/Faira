import type { ExpenseCategory, GroupTheme, ScenarioType } from "@/lib/supabase/database.types";

export const SCENARIO_OPTIONS = [
  {
    value: "travel",
    label: "旅行",
    description: "机票、酒店、打车、门票都能记。",
  },
  {
    value: "dining",
    label: "聚餐",
    description: "吃饭、唱 K、露营后快速 AA。",
  },
  {
    value: "rent",
    label: "合租",
    description: "房租、水电、日用品轻松分摊。",
  },
  {
    value: "couple",
    label: "情侣",
    description: "共同消费轻量记录，不严肃。",
  },
  {
    value: "team",
    label: "团建",
    description: "团队活动垫付与报销前先算清。",
  },
] as const satisfies readonly {
  value: ScenarioType;
  label: string;
  description: string;
}[];

export const GROUP_THEME_OPTIONS = [
  {
    value: "aurora",
    label: "旅行蓝紫",
    description: "深蓝、紫色、青色和高光白，适合旅行与团队。",
    accent: "from-indigo-500 via-violet-500 to-cyan-400",
    surface: "from-indigo-950 via-violet-800 to-cyan-500",
    soft: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
  },
  {
    value: "peach",
    label: "温暖橙粉",
    description: "奶油白、蜜桃橙、珊瑚粉和深棕，适合聚会与情侣。",
    accent: "from-orange-300 via-rose-300 to-pink-400",
    surface: "from-[#FFF4E6] via-[#FDBA74] to-[#FB7185]",
    soft: "bg-orange-50 text-orange-800 ring-orange-200/70",
  },
  {
    value: "onyx",
    label: "高级黑金",
    description: "近黑、香槟金、灰白与玻璃质感，适合合租和成熟场景。",
    accent: "from-zinc-950 via-stone-700 to-amber-300",
    surface: "from-zinc-950 via-zinc-800 to-amber-400",
    soft: "bg-zinc-100 text-zinc-800 ring-zinc-300/70",
  },
] as const satisfies readonly {
  value: GroupTheme;
  label: string;
  description: string;
  accent: string;
  surface: string;
  soft: string;
}[];

export const EXPENSE_CATEGORY_OPTIONS = [
  { value: "food", label: "餐饮", description: "正餐、咖啡、夜宵" },
  { value: "transport", label: "交通", description: "打车、地铁、机票" },
  { value: "stay", label: "住宿", description: "酒店、民宿、房租" },
  { value: "tickets", label: "门票", description: "景区、展览、演出" },
  { value: "shopping", label: "购物", description: "日用品、伴手礼" },
  { value: "entertainment", label: "娱乐", description: "唱 K、桌游、露营" },
  { value: "other", label: "其他", description: "无法归类的支出" },
] as const satisfies readonly {
  value: ExpenseCategory;
  label: string;
  description: string;
}[];

export const AVATAR_COLORS = [
  "#4F46E5",
  "#7C3AED",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#F97316",
  "#EC4899",
  "#64748B",
] as const;

export function getScenarioMeta(value: ScenarioType) {
  return SCENARIO_OPTIONS.find((item) => item.value === value) ?? SCENARIO_OPTIONS[0];
}

export function getThemeMeta(value: GroupTheme) {
  return GROUP_THEME_OPTIONS.find((item) => item.value === value) ?? GROUP_THEME_OPTIONS[0];
}

export function getExpenseCategoryMeta(value: ExpenseCategory) {
  return EXPENSE_CATEGORY_OPTIONS.find((item) => item.value === value) ?? EXPENSE_CATEGORY_OPTIONS[EXPENSE_CATEGORY_OPTIONS.length - 1];
}

export function getAvatarColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}
