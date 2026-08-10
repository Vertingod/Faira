import { PageLoadingState } from "@/components/app/page-loading-state";

export default function NewExpenseLoading() {
  return <PageLoadingState variant="detail" title="正在准备支出表单" description="正在读取成员列表和账本信息。" />;
}
