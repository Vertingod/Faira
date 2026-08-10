# Contributing to Faira

感谢你愿意改进 Faira。这个项目仍处于 MVP 阶段，贡献应尽量聚焦、可验证，并尊重当前产品边界。

## Local development

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Supabase 配置是可选的；不配置时可以使用 Demo 模式预览主要界面。不要把任何真实环境变量提交到仓库。

## Before opening a Pull Request

```powershell
npm run verify
```

该命令会依次运行单元测试、类型检查、lint 和生产构建。

## Code style

- 使用 TypeScript，并遵循现有 ESLint 与项目结构。
- 保持移动端优先，不破坏窄屏布局。
- 优先复用现有组件和设计 token，避免引入无关依赖或大型 UI 框架。
- 金额计算使用整数分，结算逻辑应与 UI 解耦并配套测试。
- 一次 PR 解决一个清晰问题；避免顺手进行大规模重构。
- 功能或行为变化应同步更新相关文档和测试。

## Secrets and generated files

请勿提交：

- `.env.local` 或其他真实环境配置
- Supabase service role key、数据库密码、JWT secret、access token
- `.next/`、`node_modules/`、`qa-artifacts/`、`test-results/`、日志等本地产物

## Issue suggestion

一个有帮助的 Issue 通常包含：

- 问题或需求背景
- 可复现步骤或使用场景
- 预期行为
- 设备、浏览器与 Node.js 版本
- 不含敏感信息的截图或错误摘要

## Pull Request suggestion

请在 PR 中说明：

- 为什么需要这次改动
- 改了什么
- 如何验证
- 是否影响移动端布局、Supabase schema 或安全边界
- 是否更新了测试和文档

提交即表示你同意你的贡献按照本仓库的 MIT License 发布。
