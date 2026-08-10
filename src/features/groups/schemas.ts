import { z } from "zod";

import type { ExpenseCategory, GroupTheme, ScenarioType } from "@/lib/supabase/database.types";
import { getAvatarColor } from "./constants";

export const scenarioTypeSchema = z.enum(["travel", "dining", "rent", "couple", "team"]);
export const groupThemeSchema = z.enum(["aurora", "peach", "onyx"]);
export const expenseCategorySchema = z.enum(["food", "transport", "stay", "tickets", "shopping", "entertainment", "other"]);

const rawMemberSchema = z.object({
  name: z.string().max(24, "成员姓名最多 24 个字符"),
});

export const createGroupFormSchema = z.object({
  name: z.string().max(60, "账本名称最多 60 个字符"),
  scenarioType: scenarioTypeSchema,
  currency: z.string().max(8).default("CNY"),
  theme: groupThemeSchema.default("aurora"),
  note: z.string().max(240, "备注最多 240 个字符").optional(),
  members: z.array(rawMemberSchema).min(1).max(20, "MVP 单个账本最多 20 位成员"),
});

export const normalizedCreateGroupSchema = createGroupFormSchema
  .extend({
    name: z.string().min(1, "请输入账本名称").max(60, "账本名称最多 60 个字符"),
    currency: z.literal("CNY"),
    note: z.string().max(240).nullable(),
    members: z
      .array(
        z.object({
          name: z.string().min(1, "请输入成员姓名").max(24, "成员姓名最多 24 个字符"),
          avatarColor: z.string().min(1),
          avatarUrl: z.string().url().nullable(),
        }),
      )
      .min(2, "至少需要 2 位成员")
      .max(20, "MVP 单个账本最多 20 位成员"),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>();

    value.members.forEach((member, index) => {
      const key = member.name.trim().toLocaleLowerCase("zh-CN");
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["members", index, "name"],
          message: "成员姓名不能重复",
        });
      }
      seen.add(key);
    });
  });

export const createExpenseFormSchema = z.object({
  groupId: z.string().min(1, "缺少账本 ID"),
  title: z.string().max(80, "支出标题最多 80 个字符"),
  amount: z.string().max(20, "金额过大"),
  category: expenseCategorySchema,
  paidByMemberId: z.string().min(1, "请选择付款人"),
  participantMemberIds: z.array(z.string().min(1)).max(20, "MVP 单笔支出最多 20 位参与人"),
  date: z.string().min(1, "请选择日期"),
  note: z.string().max(240, "备注最多 240 个字符").optional(),
});

export const normalizedCreateExpenseSchema = z.object({
  groupId: z.string().min(1, "缺少账本 ID"),
  title: z.string().min(1, "请输入支出标题").max(80, "支出标题最多 80 个字符"),
  amountCents: z.number().int().positive("金额必须大于 0").max(999_999_999, "金额过大"),
  category: expenseCategorySchema,
  paidByMemberId: z.string().min(1, "请选择付款人"),
  participantMemberIds: z.array(z.string().min(1)).min(1, "至少选择 1 位参与人").max(20, "MVP 单笔支出最多 20 位参与人"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "请选择有效日期"),
  note: z.string().max(240).nullable(),
});

export type CreateGroupFormValues = z.infer<typeof createGroupFormSchema>;
export type CreateGroupInput = z.infer<typeof normalizedCreateGroupSchema>;
export type CreateExpenseFormValues = z.infer<typeof createExpenseFormSchema>;
export type CreateExpenseInput = z.infer<typeof normalizedCreateExpenseSchema>;

export function normalizeCreateGroupInput(input: CreateGroupFormValues): CreateGroupInput {
  const members = input.members
    .map((member, index) => ({
      name: member.name.trim(),
      avatarColor: getAvatarColor(index),
      avatarUrl: null,
    }))
    .filter((member) => member.name.length > 0);

  return normalizedCreateGroupSchema.parse({
    name: input.name.trim(),
    scenarioType: input.scenarioType as ScenarioType,
    currency: (input.currency || "CNY").trim().toUpperCase(),
    theme: input.theme as GroupTheme,
    note: input.note?.trim() ? input.note.trim() : null,
    members,
  });
}

export function parseAmountToCents(rawAmount: string) {
  const amount = rawAmount.trim();

  if (!amount) {
    throw new Error("请输入金额");
  }

  if (!/^\d+(?:\.\d+)?$/.test(amount)) {
    throw new Error("请输入有效金额");
  }

  if (!/^\d+(?:\.\d{1,2})?$/.test(amount)) {
    throw new Error("金额最多支持两位小数");
  }

  const [yuanPart, centsPart = ""] = amount.split(".");
  const cents = Number(yuanPart) * 100 + Number(centsPart.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents)) {
    throw new Error("金额过大");
  }

  if (cents <= 0) {
    throw new Error("金额必须大于 0");
  }

  return cents;
}

export function normalizeCreateExpenseInput(input: CreateExpenseFormValues): CreateExpenseInput {
  const participantMemberIds = Array.from(new Set(input.participantMemberIds.map((id) => id.trim()).filter(Boolean)));

  return normalizedCreateExpenseSchema.parse({
    groupId: input.groupId.trim(),
    title: input.title.trim(),
    amountCents: parseAmountToCents(input.amount),
    category: input.category as ExpenseCategory,
    paidByMemberId: input.paidByMemberId.trim(),
    participantMemberIds,
    date: input.date.trim(),
    note: input.note?.trim() ? input.note.trim() : null,
  });
}

export function buildEqualExpenseShares(amountCents: number, participantMemberIds: string[]) {
  const uniqueParticipantIds = Array.from(new Set(participantMemberIds.filter(Boolean)));

  if (uniqueParticipantIds.length === 0) {
    throw new Error("至少选择 1 位参与人");
  }

  const baseShare = Math.floor(amountCents / uniqueParticipantIds.length);
  const remainder = amountCents % uniqueParticipantIds.length;

  return uniqueParticipantIds.map((memberId, index) => ({
    memberId,
    shareAmountCents: baseShare + (index < remainder ? 1 : 0),
  }));
}

export function getCreateGroupErrorMessage(error: unknown) {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? "请检查账本信息";
  }

  return "请检查账本信息";
}

export function getCreateExpenseErrorMessage(error: unknown) {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? "请检查支出信息";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "请检查支出信息";
}
