"use server";

import { revalidatePath } from "next/cache";

import type { Json } from "@/lib/supabase/database.types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildEqualExpenseShares,
  getCreateExpenseErrorMessage,
  getCreateGroupErrorMessage,
  normalizeCreateExpenseInput,
  normalizeCreateGroupInput,
  type CreateExpenseFormValues,
  type CreateGroupFormValues,
} from "./schemas";

type CreateGroupActionResult =
  | { ok: true; groupId: string }
  | { ok: false; error: string };

type CreateExpenseActionResult =
  | { ok: true; expenseId: string }
  | { ok: false; error: string };

export async function createGroupAction(values: CreateGroupFormValues): Promise<CreateGroupActionResult> {
  let input;

  try {
    input = normalizeCreateGroupInput(values);
  } catch (error) {
    return { ok: false, error: getCreateGroupErrorMessage(error) };
  }

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      ok: false,
      error: "还没有配置 Supabase。请复制 .env.example 到 .env.local 并填入项目 URL 与 anon key。",
    };
  }

  const { data, error } = await supabase.rpc("create_group_with_members", {
    p_name: input.name,
    p_scenario_type: input.scenarioType,
    p_currency: input.currency,
    p_theme: input.theme,
    p_note: input.note,
    p_members: input.members.map((member) => ({
      name: member.name,
      avatar_color: member.avatarColor,
      avatar_url: member.avatarUrl,
    })) as Json,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const groupId = data?.[0]?.group_id;

  if (!groupId) {
    return { ok: false, error: "Supabase 已响应，但没有返回账本 ID" };
  }

  revalidatePath("/groups");
  revalidatePath("/groups/" + groupId);

  return { ok: true, groupId };
}

export async function createExpenseAction(values: CreateExpenseFormValues): Promise<CreateExpenseActionResult> {
  let input;

  try {
    input = normalizeCreateExpenseInput(values);
  } catch (error) {
    return { ok: false, error: getCreateExpenseErrorMessage(error) };
  }

  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return {
      ok: false,
      error: "还没有配置 Supabase。配置 .env.local 后才能保存真实支出。",
    };
  }

  const { data: members, error: membersError } = await supabase
    .from("members")
    .select("id")
    .eq("group_id", input.groupId);

  if (membersError) {
    return { ok: false, error: membersError.message };
  }

  const memberIds = new Set((members ?? []).map((member) => member.id));

  if (!memberIds.has(input.paidByMemberId)) {
    return { ok: false, error: "付款人不属于当前账本" };
  }

  const invalidParticipant = input.participantMemberIds.find((memberId) => !memberIds.has(memberId));
  if (invalidParticipant) {
    return { ok: false, error: "参与人不属于当前账本" };
  }

  const shares = buildEqualExpenseShares(input.amountCents, input.participantMemberIds);

  const { data, error } = await supabase.rpc("create_expense_with_participants", {
    p_group_id: input.groupId,
    p_title: input.title,
    p_amount_cents: input.amountCents,
    p_category: input.category,
    p_paid_by_member_id: input.paidByMemberId,
    p_date: input.date,
    p_note: input.note,
    p_participants: shares.map((share) => ({
      member_id: share.memberId,
      share_amount_cents: share.shareAmountCents,
    })) as Json,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const expenseId = data?.[0]?.expense_id;

  if (!expenseId) {
    return { ok: false, error: "Supabase 已响应，但没有返回支出 ID" };
  }

  revalidatePath("/groups");
  revalidatePath("/groups/" + input.groupId);

  return { ok: true, expenseId };
}
