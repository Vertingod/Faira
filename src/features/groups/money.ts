export function formatCentsForPreview(cents: number, currency = "CNY") {
  const amount = (cents / 100).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return currency === "CNY" ? "¥" + amount : currency + " " + amount;
}
