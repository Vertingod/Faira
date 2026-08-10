import { PageLoadingState } from "@/components/app/page-loading-state";

export default function GroupsLoading() {
  return <PageLoadingState title="正在打开你的 AA 账本" description="正在读取最近账本、成员和支出摘要。" />;
}
