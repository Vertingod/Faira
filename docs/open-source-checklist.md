# Faira Open Source Checklist

在创建或公开 GitHub 仓库前逐项确认：

- [ ] README 在 GitHub 与本地编辑器中均能正常显示中文
- [ ] `LICENSE` 已存在，并确认使用 MIT License
- [ ] `.env.local` 已被 `.gitignore` 忽略
- [ ] `.env.example` 只包含空值或明显 placeholder，不含 secrets
- [ ] `npm run verify` 已通过
- [ ] QA 截图、测试产物和本地日志已删除或被忽略
- [ ] 已确认可提交文件中不存在 Supabase service role key
- [ ] 已确认不存在数据库密码、JWT secret、access token 或数据库连接字符串
- [ ] 已准备 GitHub 仓库描述、topics 与项目截图
- [ ] 项目截图已确认不含真实 Supabase 项目 ref、token 或个人信息
- [ ] 已决定仓库先设为 private 还是直接 public
- [ ] 已确认当前阶段暂不部署 Production，或已完成生产安全检查
- [ ] 已检查 `git status --short`，确认首次提交文件范围正确
