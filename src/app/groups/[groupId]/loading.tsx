import { PageLoadingState } from "@/components/app/page-loading-state";

export default function GroupDetailLoading() {
  return <PageLoadingState variant="detail" title="正在整理账本仪表盘" description="正在计算总消费、人均消费和成员垫付情况。" />;
}
