import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ExpenseCreateForm } from "@/features/groups/components/expense-create-form";
import { getGroupDetail } from "@/features/groups/queries";

export const metadata: Metadata = {
  title: "添加支出 · Faira",
  description: "为 Faira 账本添加一笔共同支出。",
};

export default async function NewExpensePage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const { group } = await getGroupDetail(groupId);

  if (!group) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <ExpenseCreateForm group={group} />
    </main>
  );
}
