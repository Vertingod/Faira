# Faira 部署准备指南

最后更新：2026-08-05

Faira 已具备 Next.js 生产构建和 Vercel 部署所需的基础文件，但当前项目尚未宣称正式上线。本指南用于未来的部署准备，不要求现在创建远程仓库或部署 Production。

## 1. 本地发布前验证

```powershell
npm install
npm run verify
```

`verify` 会运行：

1. Vitest 单元测试
2. TypeScript 类型检查
3. ESLint
4. Next.js 生产构建

通过这些检查不代表 Supabase 权限已达到生产标准，还需要单独完成数据库安全审计与真实环境验证。

## 2. Vercel 项目准备

未来可以选择：

- 将 GitHub 仓库导入 Vercel
- 使用 Vercel CLI 创建 Preview 部署

当前阶段建议先保持仓库 private，复核文档、截图、许可证、环境变量和提交历史，再决定是否公开及部署 Production。

本仓库的 `.vercelignore` 会排除依赖、构建输出、环境文件、QA 产物、测试产物和日志。

## 3. 环境变量

在部署平台中单独配置：

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

只使用目标 Supabase 项目的公开前端配置。不要上传 `.env.local`，不要把 service role key、数据库密码、JWT secret、access token 或连接字符串写进 Vercel 前端环境变量。

Preview 与 Production 建议使用独立的 Supabase 项目或至少独立、经过审计的权限与数据边界。

## 4. Supabase 准备

部署前需要：

1. 审阅并执行 `supabase/schema.sql`。
2. 使用 `supabase/security-audit.sql` 检查 RLS、policy、grant 与 RPC。
3. 确认当前宽松 MVP policy 不会直接暴露真实生产数据。
4. 为公开生产版本设计 Auth、owner 和 share token 权限。
5. 配置限流、监控、告警与密钥轮换流程。

不要在部署流程中自动执行未经审阅、可能影响真实数据的 SQL。

## 5. Security Headers

`next.config.mjs` 当前设置了基础响应头：

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- 限制相机、麦克风、地理位置和支付能力的 `Permissions-Policy`

这些响应头只是基础防护，不能代替身份认证、授权、输入校验、限流和数据库权限设计。

## 6. 部署后检查

未来完成 Preview 或 Production 部署后，应手动验证：

- Landing Page、账本列表、创建账本、添加支出、详情和结算页
- 移动端窄屏布局与海报生成/保存
- 404、错误状态与加载状态
- Supabase 真实读写与 RLS 拒绝路径
- 日志中没有凭据、个人信息或数据库连接信息
- 安全响应头和 PWA manifest 正常返回

## 7. 当前 MVP 限制

当前版本尚未实现 Supabase Auth、商业级权限、多货币、自定义比例、OCR、支付或复杂报表。不要在部署说明或产品宣传中把这些能力描述为已完成。
