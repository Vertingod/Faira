import type { Metadata } from "next";

import { GroupCreateForm } from "@/features/groups/components/group-create-form";

export const metadata: Metadata = {
  title: "创建账本 · Faira",
  description: "创建旅行、聚餐、合租或情侣共同消费账本。",
};

export default function NewGroupPage() {
  return (
    <main className="mx-auto min-h-[100dvh] w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
      <GroupCreateForm />
    </main>
  );
}
