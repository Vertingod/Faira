import { PageLoadingState } from "@/components/app/page-loading-state";

export default function SettlementLoading() {
  return <PageLoadingState variant="settlement" title="正在生成结算建议" description="正在抵消成员余额，并准备海报预览。" />;
}
