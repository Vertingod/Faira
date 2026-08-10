# Faira 生产安全检查清单

最后更新：2026-08-05

当前 schema 是无登录内测 MVP，RLS 策略偏宽松。以下项目完成前，不建议将 Faira 作为公开商业化服务处理真实消费数据。

## P0：公开部署前必须完成

- [ ] 确认 `.env.local`、数据库密码、JWT secret、access token 和高权限密钥未进入 Git 历史
- [ ] 确认前端只使用 Supabase anon/public key
- [ ] 确认 service role key 未出现在源码、文档、Issue、截图、日志或部署前端变量中
- [ ] 如果任何敏感密钥曾暴露，已在 Supabase 或对应平台完成撤销与轮换
- [ ] 使用 `supabase/security-audit.sql` 审计 RLS、policy、grant 与 RPC
- [ ] 移除或替换 `using (true)` / `with check (true)` 的宽松 MVP policy
- [ ] 收紧 `anon` 的表权限和 RPC execute 权限
- [ ] 引入 Supabase Auth，并实现 owner 级访问控制
- [ ] 实现服务端校验的 share token 权限，而不是仅依赖公开 group ID
- [ ] 为写操作增加限流与防滥用措施

## P1：生产稳定性

- [ ] Preview 与 Production 使用清晰隔离的数据环境
- [ ] 配置错误监控、结构化日志与告警
- [ ] 日志不会记录环境变量、token、个人信息或完整数据库错误上下文
- [ ] 建立备份、恢复与数据删除流程
- [ ] 验证所有输入限制、金额边界和 RPC 异常路径
- [ ] 在真实移动设备上验证海报下载与分享体验

## P2：运营与维护

- [ ] 建立依赖更新与漏洞响应流程
- [ ] 建立密钥定期轮换与离职/设备丢失处理流程
- [ ] 明确隐私说明、数据保留策略与用户支持渠道
- [ ] 对公开 API、分享链接和异常流量进行持续监控

## 发布确认

- [ ] `npm run verify` 通过
- [ ] Preview 环境验收通过
- [ ] 未使用真实生产数据进行未经授权的测试
- [ ] 已由维护者复核本清单并明确批准 Production 发布
