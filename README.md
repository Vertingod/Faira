# Faira

> **旅行聚会，分得清。**<br>
> *A mobile-first split expense app for trips, gatherings, roommates, and couples.*

Faira 是一款移动端优先的 AA 账本，面向旅行、聚会、合租与情侣共同消费场景：把多人支出、成员分摊和最终结算放进同一个清晰的账本里。

**从记账到结算，一次完成：** 创建账本、记录多人支出、计算成员余额与最简还款路径，并生成 9:16 结算海报。

[立即在线试用 Faira](https://vertingod.github.io/Faira/) · [查看使用说明](docs/usage.html) · [配置 Supabase](docs/supabase-setup.md)

> [!IMPORTANT]
> **MVP / Demo 状态**：未配置 Supabase 时，可先使用 Demo 模式预览主要界面。当前版本适合本地体验、学习、贡献与二次开发；由于仍是无登录 MVP，暂不建议直接作为公开生产服务部署。请在部署前阅读 [安全说明](#security-notes) 与 [部署准备指南](docs/deployment.md)。

这是一个受到 AA 账本产品启发、从零开发的开源项目。Faira 不是任何现有项目的 fork 或复制品，它有自己的视觉风格、产品定位与实现方式。

## Preview / 预览

- **立即在线试用**：[打开 Faira 交互 Demo](https://vertingod.github.io/Faira/)
- **GitHub Pages 源文件**：`docs/` 目录由 `.github/workflows/deploy-pages.yml` 发布，首页会先进入可操作的静态 Demo，再向下展示项目介绍。
- **本地直接打开**：双击 `docs/demo.html`，或在仓库根目录运行 `npx serve docs`。
- **使用说明网页**：[docs/usage.html](docs/usage.html)

静态试用页不连接 Supabase，数据只保存在访客自己的浏览器中，适合公开展示 Faira 的核心交互。GitHub 仓库页面用于查看代码，真正可交互的入口是上面的 GitHub Pages 地址。

## Features

- 创建账本，并配置场景、成员、主题与备注
- 添加多人支出，记录付款人、参与人、分类、日期与备注
- 支持所有人平分和指定成员平分
- 账本详情 Dashboard：总支出、人均、成员垫付、最近支出
- 自动计算成员已支付、应承担与净余额
- 生成实用的最简还款路径
- 预览并下载 9:16 结算海报 PNG
- Supabase 数据模型与创建账本、创建支出的 RPC
- 基础 PWA manifest 与移动端 metadata
- 未配置 Supabase 时可使用 Demo 模式预览主要界面

## Use Cases

- **旅行**：多人先后垫付交通、住宿、门票与餐饮，结束后统一结算
- **聚会**：快速记录聚餐、娱乐或活动费用，并指定实际参与成员
- **合租**：整理房租、水电、日用品等共同支出
- **情侣共同消费**：记录日常共同开销，减少重复计算

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.3.0 App Router |
| UI | React 19.2.8, TypeScript, Tailwind CSS 4 |
| Components | shadcn/ui 风格的本地组件、Base UI、Lucide React |
| Data | Supabase JavaScript SDK、Supabase SSR、PostgreSQL、RPC、RLS |
| Forms & Validation | React Hook Form、Zod |
| Motion & Feedback | Motion、Sonner |
| Poster | html-to-image |
| Testing | Vitest、Testing Library、jsdom |
| Deployment target | Vercel（仅完成部署准备，尚未宣称生产上线） |

## Getting Started

### Requirements

- Node.js `>= 20.9.0`
- npm
- 可选：一个 Supabase 项目。没有 Supabase 也可以先体验 Demo 模式。

### Install and run

```powershell
npm install
npm run dev
```

打开 `http://localhost:3000`。

## Environment Variables

复制示例文件：

```powershell
Copy-Item .env.example .env.local
```

填写 Supabase 的公开前端配置：

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

> Do not put the Supabase service role key in this project.
>
> `.env.local` 只用于本地环境，不应提交到 Git。公开仓库中只能保留不含真实值的 `.env.example`。

## Supabase Setup

1. 创建 Supabase 项目。
2. 在 SQL Editor 中审阅并执行 [`supabase/schema.sql`](./supabase/schema.sql)。
3. 确认 `groups`、`members`、`expenses`、`expense_participants` 等表已创建。
4. 确认 `create_group_with_members` 与 `create_expense_with_participants` RPC 可用。
5. 将公开 Project URL 与 anon/public key 写入本地 `.env.local`，然后重启开发服务器。

详细步骤见 [`docs/supabase-setup.md`](./docs/supabase-setup.md)。

当前 schema 是为了无登录内测准备的 MVP 版本，RLS 策略明显偏宽松，不适合直接用于公开商业化服务。请先阅读 [Security Notes](#security-notes) 与 [`SECURITY.md`](./SECURITY.md)。

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | 启动本地开发服务器 |
| `npm test` | 运行 Vitest 单元测试 |
| `npm run typecheck` | 执行 TypeScript 类型检查 |
| `npm run lint` | 执行 ESLint |
| `npm run build` | 创建 Next.js 生产构建 |
| `npm run start` | 启动已生成的生产构建 |
| `npm run verify` | 依次运行 test、typecheck、lint 和 build |

## Project Structure

```text
Faira/
├─ .github/                 # Issue 与 Pull Request 模板
├─ docs/                    # 路线图、部署、安全与 Supabase 文档
├─ public/                  # 可公开提交的静态资源
├─ src/
│  ├─ app/                  # Next.js App Router 页面与 manifest
│  ├─ components/           # 营销页、应用与基础 UI 组件
│  ├─ features/groups/      # 账本、支出、结算与海报逻辑
│  └─ lib/supabase/         # Supabase 客户端与类型
├─ supabase/                # MVP schema 与只读安全审计 SQL
├─ .env.example             # 无真实值的环境变量模板
└─ package.json             # 项目脚本与依赖
```

## Testing

结算、金额解析、平分、表单 schema、海报数据与 PWA manifest 已有 Vitest 覆盖。提交 Pull Request 前请运行：

```powershell
npm run verify
```

`verify` 通过只代表当前自动化测试、类型检查、lint 与生产构建通过，不等同于完成真实 Supabase 权限审计或生产环境验证。

## Deployment

Faira 已为 Vercel 部署做基础准备，但当前阶段不要求上线 Production。

部署前至少需要：

1. 运行 `npm run verify`。
2. 在部署平台单独配置公开的 Supabase URL 与 anon/public key。
3. 不上传 `.env.local`，不在前端配置任何高权限密钥。
4. 收紧 RLS，并完成 Auth、owner/share token 权限、限流与监控方案。
5. 按 [`docs/production-security-checklist.md`](./docs/production-security-checklist.md) 完成上线前检查。

更多说明见 [`docs/deployment.md`](./docs/deployment.md)。

## Security Notes

- 当前是**无登录 MVP**，尚未实现 Supabase Auth 登录体系。
- 当前 Supabase RLS 为内测便利而设置得较宽松，不能视为商业级权限系统。
- 不要提交 `.env.local`、数据库密码、JWT secret、access token 或任何高权限密钥。
- 前端仅允许使用 Supabase anon/public key；不要在本项目中放置 service role key。
- 商业化或公开生产部署前，建议加入 Supabase Auth、owner 权限、share token 校验、限流、审计日志、错误监控与密钥轮换流程。

如果发现安全问题，请阅读 [`SECURITY.md`](./SECURITY.md)。

## Roadmap

路线图以真实 MVP 边界为准，不把尚未实现的能力写成已完成。参见 [`docs/roadmap.md`](./docs/roadmap.md)。

近期重点包括编辑/删除支出、账本设置、分享 token 权限、更好的移动端海报保存体验、开源整理和生产部署流程优化。

## Contributing

欢迎通过 Issue 或 Pull Request 改进 Faira。开始前请阅读 [`CONTRIBUTING.md`](./CONTRIBUTING.md)，并在提交 PR 前运行：

```powershell
npm run verify
```

请保持改动聚焦，不提交 secrets、生成产物或与问题无关的大规模重构。

## License

Faira 使用 [MIT License](./LICENSE)。
