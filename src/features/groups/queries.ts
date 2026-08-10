import type { Database } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAvatarColor } from "./constants";

type GroupRow = Database["public"]["Tables"]["groups"]["Row"];
type MemberRow = Database["public"]["Tables"]["members"]["Row"];
type ExpenseRow = Database["public"]["Tables"]["expenses"]["Row"];
type ExpenseParticipantRow = Database["public"]["Tables"]["expense_participants"]["Row"];

export type ExpenseWithParticipants = ExpenseRow & {
  participants: ExpenseParticipantRow[];
};

export type GroupListItem = GroupRow & {
  members: MemberRow[];
  totalAmountCents: number;
  expenseCount: number;
  latestExpenseTitle: string | null;
};

export type GroupDetail = GroupRow & {
  members: MemberRow[];
  expenses: ExpenseWithParticipants[];
  totalAmountCents: number;
  averageAmountCents: number;
};

export type GroupsQueryResult = {
  groups: GroupListItem[];
  isDemo: boolean;
  error: string | null;
};

export type GroupDetailQueryResult = {
  group: GroupDetail | null;
  isDemo: boolean;
  error: string | null;
};

const nowIso = new Date().toISOString();

const demoMembers: MemberRow[] = ["小王", "小李", "小张"].map((name, index) => ({
  id: "demo-member-" + (index + 1),
  group_id: "demo-hangzhou-trip",
  name,
  avatar_color: getAvatarColor(index),
  avatar_url: null,
  display_order: index,
  created_at: nowIso,
  updated_at: nowIso,
}));

const demoExpenses: ExpenseRow[] = [
  {
    id: "demo-expense-1",
    group_id: "demo-hangzhou-trip",
    title: "西湖边晚餐",
    amount_cents: 38600,
    category: "food",
    paid_by_member_id: "demo-member-1",
    date: "2026-08-05",
    note: "可继续添加真实支出",
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    id: "demo-expense-2",
    group_id: "demo-hangzhou-trip",
    title: "酒店定金",
    amount_cents: 82000,
    category: "stay",
    paid_by_member_id: "demo-member-2",
    date: "2026-08-04",
    note: null,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

const demoParticipants: ExpenseParticipantRow[] = demoExpenses.flatMap((expense) => {
  const baseShare = Math.floor(expense.amount_cents / demoMembers.length);
  const remainder = expense.amount_cents % demoMembers.length;

  return demoMembers.map((member, index) => ({
    id: expense.id + "-participant-" + member.id,
    expense_id: expense.id,
    member_id: member.id,
    share_amount_cents: baseShare + (index < remainder ? 1 : 0),
    created_at: nowIso,
    updated_at: nowIso,
  }));
});

const demoGroup: GroupRow = {
  id: "demo-hangzhou-trip",
  owner_user_id: null,
  name: "杭州三日游",
  scenario_type: "travel",
  currency: "CNY",
  theme: "aurora",
  note: "演示数据：配置 Supabase 后可创建真实账本。",
  share_token: "demo-token",
  created_at: nowIso,
  updated_at: nowIso,
};

function attachParticipants(expenses: ExpenseRow[], participants: ExpenseParticipantRow[]): ExpenseWithParticipants[] {
  return expenses.map((expense) => ({
    ...expense,
    participants: participants.filter((participant) => participant.expense_id === expense.id),
  }));
}

function toListItem(group: GroupRow, members: MemberRow[], expenses: ExpenseRow[]): GroupListItem {
  const groupExpenses = expenses.filter((expense) => expense.group_id === group.id);
  const groupMembers = members
    .filter((member) => member.group_id === group.id)
    .sort((a, b) => a.display_order - b.display_order);
  const totalAmountCents = groupExpenses.reduce((sum, expense) => sum + expense.amount_cents, 0);
  const latestExpense = [...groupExpenses].sort((a, b) => b.date.localeCompare(a.date))[0];

  return {
    ...group,
    members: groupMembers,
    totalAmountCents,
    expenseCount: groupExpenses.length,
    latestExpenseTitle: latestExpense?.title ?? null,
  };
}

function toDetail(group: GroupRow, members: MemberRow[], expenses: ExpenseRow[], participants: ExpenseParticipantRow[]): GroupDetail {
  const sortedMembers = [...members].sort((a, b) => a.display_order - b.display_order);
  const sortedExpenses = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const expensesWithParticipants = attachParticipants(sortedExpenses, participants);
  const totalAmountCents = sortedExpenses.reduce((sum, expense) => sum + expense.amount_cents, 0);
  const averageAmountCents = sortedMembers.length > 0 ? Math.round(totalAmountCents / sortedMembers.length) : 0;

  return {
    ...group,
    members: sortedMembers,
    expenses: expensesWithParticipants,
    totalAmountCents,
    averageAmountCents,
  };
}

export async function getGroups(): Promise<GroupsQueryResult> {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      groups: [toListItem(demoGroup, demoMembers, demoExpenses)],
      isDemo: true,
      error: null,
    };
  }

  const { data: groups, error: groupsError } = await supabase
    .from("groups")
    .select("*")
    .order("updated_at", { ascending: false });

  if (groupsError) {
    return { groups: [toListItem(demoGroup, demoMembers, demoExpenses)], isDemo: true, error: groupsError.message };
  }

  const groupRows = groups ?? [];
  const groupIds = groupRows.map((group) => group.id);

  if (groupIds.length === 0) {
    return { groups: [], isDemo: false, error: null };
  }

  const [{ data: members, error: membersError }, { data: expenses, error: expensesError }] = await Promise.all([
    supabase.from("members").select("*").in("group_id", groupIds),
    supabase.from("expenses").select("*").in("group_id", groupIds),
  ]);

  const error = membersError?.message ?? expensesError?.message ?? null;

  return {
    groups: groupRows.map((group) => toListItem(group, members ?? [], expenses ?? [])),
    isDemo: false,
    error,
  };
}

export async function getGroupDetail(groupId: string): Promise<GroupDetailQueryResult> {
  const supabase = await createSupabaseServerClient();

  if (!supabase || groupId.startsWith("demo-")) {
    return { group: toDetail(demoGroup, demoMembers, demoExpenses, demoParticipants), isDemo: true, error: null };
  }

  const { data: group, error: groupError } = await supabase.from("groups").select("*").eq("id", groupId).maybeSingle();

  if (groupError) {
    return { group: null, isDemo: false, error: groupError.message };
  }

  if (!group) {
    return { group: null, isDemo: false, error: null };
  }

  const [{ data: members, error: membersError }, { data: expenses, error: expensesError }] = await Promise.all([
    supabase.from("members").select("*").eq("group_id", groupId).order("display_order"),
    supabase.from("expenses").select("*").eq("group_id", groupId).order("date", { ascending: false }),
  ]);

  const expenseRows = expenses ?? [];
  const expenseIds = expenseRows.map((expense) => expense.id);
  const { data: participants, error: participantsError } = expenseIds.length > 0
    ? await supabase.from("expense_participants").select("*").in("expense_id", expenseIds)
    : { data: [], error: null };

  return {
    group: toDetail(group, members ?? [], expenseRows, participants ?? []),
    isDemo: false,
    error: membersError?.message ?? expensesError?.message ?? participantsError?.message ?? null,
  };
}
