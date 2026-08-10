# Faira Supabase 设置

最后更新：2026-08-05

Faira 可以在未配置 Supabase 时以 Demo 模式预览主要界面。要创建和持久化真实账本、成员与支出，需要准备一个 Supabase 项目并执行本仓库的 MVP schema。

## 1. 创建 Supabase 项目

在 Supabase Dashboard 创建项目，并妥善保存平台要求的项目凭据。不要把数据库密码、JWT secret 或任何高权限密钥写入本仓库。

前端只需要：

- Project URL
- anon/public key

不要在浏览器端使用 service role key。

## 2. 配置本地环境变量

复制示例文件：

```powershell
Copy-Item .env.example .env.local
```

在 `.env.local` 中填写公开前端配置：

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

`.env.local` 已被 `.gitignore` 忽略，不应提交。不要把真实值复制到 README、Issue、截图、日志或示例文件。

## 3. 审阅并执行 schema

在 Supabase SQL Editor 中打开并审阅 [`../supabase/schema.sql`](../supabase/schema.sql)，确认目标项目无重要冲突后再执行。

该脚本会创建或配置：

- `profiles`
- `groups`
- `members`
- `expenses`
- `expense_participants`
- `create_group_with_members`
- `create_expense_with_participants`
- 相关类型、索引、触发器、RLS policy 与 grant

脚本设计为可重复执行，但在已有业务数据或自定义策略的项目中，仍应先备份并逐段审阅。本次开源整理不会自动连接 Supabase，也不会执行任何线上 SQL。

## 4. 验证本地连接

重启开发服务器：

```powershell
npm run dev
```

然后检查：

1. `/groups` 不再只显示 Demo 提示。
2. 可以创建账本和成员。
3. 可以添加支出并选择参与成员。
4. 账本详情和结算页可以读取刚创建的数据。

如果查询失败，请优先检查环境变量是否完整、schema 是否执行成功，以及 Supabase 项目日志中的实际错误。不要通过临时加入高权限密钥来绕过问题。

## 5. 当前 MVP RLS 说明

当前 schema 虽然启用了 RLS，但 policy 使用了便于无登录内测的宽松匿名读写规则，同时将两个创建 RPC 开放给 `anon` 与 `authenticated` 角色。

这不是商业级权限设计。公开生产部署前需要至少完成：

- Supabase Auth
- `owner_user_id` 所有者校验
- 服务端 share token 校验
- 收紧表级 grant 与 RPC execute 权限
- 限流、防滥用、审计日志与监控

`groups.share_token` 当前只是数据模型的一部分，不能等同于已经实现安全分享权限。

## 6. 只读安全审计

[`../supabase/security-audit.sql`](../supabase/security-audit.sql) 只查询 RLS、policy、grant 与 RPC 暴露情况，不修改 schema 或数据。可以在公开上线前手动执行并保存审计结果。

## 7. 密钥处理

- 前端只允许使用 anon/public key。
- 不要将 service role key 写入本项目或任何 `NEXT_PUBLIC_*` 变量。
- 不要提交数据库密码、JWT secret、access token 或连接字符串。
- 如果敏感密钥曾被公开、提交或出现在截图中，应在上线前立即轮换。
