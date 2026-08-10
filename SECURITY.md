# Security Policy

Faira 当前是用于体验与二次开发的无登录 MVP，还没有商业级权限系统。请不要把当前默认安全配置直接视为公开生产环境的最终方案。

## Protect local configuration

- 不要提交 `.env.local` 或其他包含真实值的环境文件。
- 不要在前端代码、文档、Issue、截图或日志中暴露数据库密码、JWT secret、access token 或任何高权限密钥。
- 本项目的前端环境变量只应使用 Supabase Project URL 与 anon/public key。
- 不要把 Supabase service role key 放进本项目、`NEXT_PUBLIC_*` 变量或任何浏览器可访问的代码。
- 如果敏感密钥曾被提交、截图、分享或写入公开日志，应立即撤销并轮换，而不是只删除文件。

## Current MVP security boundary

`supabase/schema.sql` 启用了 RLS，但当前策略为了无登录内测而允许较宽泛的匿名读写，并向前端角色开放了 MVP 所需 RPC。`groups.share_token` 字段存在，但当前版本尚未完成基于 share token 的访问控制。

这意味着当前 schema 适合本地开发和受控内测，不适合直接承载公开商业化数据。

公开生产部署前至少需要：

- Supabase Auth
- 基于 owner 的访问控制
- 服务端校验的 share token 权限
- 收紧表权限与 RPC 执行权限
- 限流、防滥用与输入审计
- 错误监控、访问日志与告警
- 密钥轮换和应急响应流程

可使用 `supabase/security-audit.sql` 对当前 RLS、policy、grant 和 RPC 暴露面进行只读检查。

## Reporting a vulnerability

- 对不敏感的安全改进建议，可以创建 GitHub Issue。
- 对可能被利用、涉及数据或凭据的漏洞，请不要公开披露复现细节；请通过维护者提供的私有联系方式联系维护者。
- 当前安全联系占位：open an issue or contact the maintainer privately。

报告时请提供影响范围、复现条件、受影响版本和建议修复方向，但不要附带任何真实密钥或个人数据。
