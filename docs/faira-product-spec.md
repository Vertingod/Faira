# Faira 产品规格文档

> **文档状态：历史产品规划。** 本文记录 Faira 从零设计时的产品与阶段设想，不代表所有条目均已实现。当前能力与后续计划请以 [`README.md`](../README.md) 和 [`docs/roadmap.md`](./roadmap.md) 为准。

> 项目名：Faira  
> 中文副标题：旅行聚会，分得清。  
> 产品类型：移动端优先的多人 AA 账本  
> 当前阶段：MVP 设计规格  
> 创建日期：2026-08-05

---

## 1. 产品定位

Faira 是一个面向旅行、聚会、合租、情侣共同消费场景的高颜值 AA 账本。用户可以快速创建账本、添加成员、记录多人支出、自动计算每个人净余额，并生成适合分享到微信群、朋友圈或团队聊天的结算海报。

Faira 不做复杂财务系统，而是解决真实生活里的三个问题：

1. 多人消费后，谁垫了钱、谁该还钱不清楚。
2. 用聊天记录或 Excel 算账麻烦，容易出错。
3. 结算结果需要体面、清晰、好分享，减少催款尴尬。

一句话定位：

> Faira — 旅行聚会 AA 账本，快速记录共同支出，自动算清谁该还谁。

---

## 2. 目标用户与核心场景

### 目标用户

1. 朋友一起旅行，记录机票、酒店、打车、餐饮、门票。
2. 聚餐、唱 K、露营、团建结束后快速 AA。
3. 合租室友共同分摊房租、水电、日用品。
4. 情侣轻量记录共同消费，不要太严肃。

### 核心场景

#### 旅行场景

用户创建“杭州三日游”账本，添加 4 位成员。旅行中每个人陆续添加自己垫付的酒店、餐饮、打车费用。旅行结束后 Faira 自动生成：

- 每个人总付款
- 每个人应承担
- 每个人净余额
- 最简转账路径
- 结算海报

#### 聚会场景

用户创建“一起吃火锅”账本，添加 6 位成员，录入餐费和 KTV 费用，部分项目只选择实际参与人。最终生成一张结算图发到微信群。

#### 合租场景

用户创建“客厅小窝”账本，记录水电、房租、纸巾、清洁用品等费用。MVP 只做单次支出，不做周期账单。

---

## 3. MVP 范围

### MVP 做什么

1. Landing Page
2. 账本列表
3. 创建账本
4. 添加成员
5. 添加支出
6. 支出列表
7. 账本 Dashboard
8. 成员余额计算
9. 最简结算路径
10. 结算海报生成和下载
11. 移动端优先布局
12. PWA 基础配置

### MVP 不做什么

1. OCR 小票识别
2. 小票图片上传
3. 支付和转账
4. 社交好友系统
5. 自定义比例分摊
6. 多币种实时汇率
7. 企业报销
8. 复杂权限系统
9. 预算系统
10. 复杂财务报表

---

## 4. 推荐技术栈

### 主技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase Postgres
- Supabase SDK
- react-hook-form
- zod
- motion/react
- html-to-image
- Vercel
- PWA manifest

### 方案选择

MVP 主方案使用 Supabase，而不是 Prisma + PostgreSQL。

选择 Supabase 的原因：

1. 快速上线。
2. 自带 Auth、Postgres、Storage。
3. 更适合个人开发者和 vibe coding。
4. 后续可以自然支持登录、图片、小票、海报存储。
5. Supabase Dashboard 方便查看和调试数据。

工程约束：

1. 金额计算、分摊算法、结算算法必须放在 `src/lib`，不能塞进页面组件。
2. 数据库金额字段统一使用整数分 `cents`。
3. 页面组件只负责展示和交互。
4. 业务写入逻辑集中在 `src/features` 或 `src/lib/db`。

---

## 5. 数据模型

### 表关系

```text
profiles 1 ─── N groups
groups 1 ─── N members
groups 1 ─── N expenses
expenses N ─── 1 members as paid_by
expenses 1 ─── N expense_participants
expense_participants N ─── 1 members
```

### profiles

| 字段 | 类型 | MVP | 说明 |
|---|---|---|---|
| id | uuid | 是 | 对应 auth.users.id |
| name | text | 是 | 用户名 |
| avatar_url | text | 否 | 头像 |
| email | text | 否 | 邮箱 |
| created_at | timestamptz | 是 | 创建时间 |

### groups

| 字段 | 类型 | MVP | 说明 |
|---|---|---|---|
| id | uuid | 是 | 账本 ID |
| owner_user_id | uuid | 否 | 账本拥有者，MVP 可为空 |
| name | text | 是 | 账本名称 |
| scenario_type | enum | 是 | travel/dining/roommate/couple/team |
| currency | text | 是 | MVP 默认 CNY |
| theme | text | 是 | 默认 travel-blue-purple |
| note | text | 否 | 备注 |
| share_token | text | 是 | 后续分享访问使用 |
| created_at | timestamptz | 是 | 创建时间 |
| updated_at | timestamptz | 是 | 更新时间 |

### members

| 字段 | 类型 | MVP | 说明 |
|---|---|---|---|
| id | uuid | 是 | 成员 ID |
| group_id | uuid | 是 | 所属账本 |
| name | text | 是 | 成员名称 |
| avatar_color | text | 是 | 头像颜色 |
| avatar_url | text | 否 | 成员头像 |
| created_at | timestamptz | 是 | 创建时间 |

### expenses

| 字段 | 类型 | MVP | 说明 |
|---|---|---|---|
| id | uuid | 是 | 支出 ID |
| group_id | uuid | 是 | 所属账本 |
| title | text | 是 | 支出标题 |
| amount_cents | integer | 是 | 金额，单位分 |
| category | enum | 是 | food/transport/hotel/ticket/shopping/entertainment/other |
| paid_by_member_id | uuid | 是 | 付款人 |
| date | date | 是 | 支出日期 |
| note | text | 否 | 备注 |
| created_at | timestamptz | 是 | 创建时间 |
| updated_at | timestamptz | 是 | 更新时间 |

### expense_participants

| 字段 | 类型 | MVP | 说明 |
|---|---|---|---|
| id | uuid | 是 | 参与记录 ID |
| expense_id | uuid | 是 | 支出 ID |
| member_id | uuid | 是 | 参与人 |
| share_amount_cents | integer | 是 | 该成员承担金额，单位分 |

---

## 6. 页面结构

### `/`

Landing Page。

组件：

- Hero
- 产品价值说明
- 场景卡片
- 核心卖点
- 手机预览 mockup
- CTA

### `/groups`

账本列表 Dashboard。

组件：

- 顶部欢迎区
- 账本卡片列表
- 最近活动
- 创建账本按钮
- 空状态

### `/groups/new`

创建账本。

组件：

- 账本名称输入
- 场景类型选择
- 货币选择，默认 CNY
- 成员列表输入
- 主题选择
- 备注
- 创建按钮

### `/groups/[groupId]`

账本详情 Dashboard。

组件：

- 账本头部卡片
- 总消费
- 人均消费
- 待结算金额
- 成员数量
- 最近一笔消费
- 成员余额卡片
- 支出列表
- 添加支出入口
- 结算入口
- 海报入口

### `/groups/[groupId]/expenses/new`

添加支出。

组件：

- 大金额输入
- 标题输入
- 分类选择
- 付款人选择
- 参与人多选
- 分摊方式选择
- 日期
- 备注
- 保存按钮

### `/groups/[groupId]/settlement`

结算页面。

组件：

- 成员净余额
- 最简转账路径
- 海报预览
- 生成图片按钮
- 下载图片按钮

### `/groups/[groupId]/settings`

MVP 简化设置。

组件：

- 修改账本名称
- 修改主题
- 修改成员名称
- 删除账本确认

---

## 7. UI 视觉方向

默认主题：旅行蓝紫。

### 色彩

```text
Background: #F7F8FF
Primary:    #4F46E5
Secondary:  #7C3AED
Accent:     #06B6D4
Ink:        #111827
Muted:      #6B7280
Card:       rgba(255,255,255,0.78)
Highlight:  #FFFFFF
Success:    #10B981
Warning:    #F59E0B
Danger:     #EF4444
```

### 设计原则

1. 移动端优先。
2. 高级、清爽、轻盈。
3. 有 iOS App、Linear、Arc、现代金融 App 的感觉。
4. 不做传统后台表格。
5. 不使用廉价大渐变。
6. 不用大量 emoji 代替设计。
7. 使用卡片、柔和边框、细腻阴影、克制动效。

### 字体

- 英文和数字：Geist 或 Outfit。
- 中文：Noto Sans SC。
- 金额数字使用 `tabular-nums`。

### 组件

优先使用 shadcn/ui：

- Button
- Card
- Badge
- Input
- Textarea
- Select
- Checkbox
- Dialog
- Sheet
- Avatar
- Tabs
- Separator
- Skeleton
- Toast/Sonner

图标优先使用 lucide-react。若后续需要更柔和的图标风格，再统一切换到 Phosphor Icons。

---

## 8. 核心算法

### 金额规则

1. 所有金额内部使用整数分。
2. 用户输入 `123.45`，转换为 `12345`。
3. 数据库存储 `amount_cents` 和 `share_amount_cents`。
4. 页面显示时格式化为 `¥123.45`。

### 平分算法

输入：

```ts
amountCents: number
memberIds: string[]
```

输出：

```ts
Record<string, number>
```

规则：

1. 基础份额为 `Math.floor(amountCents / memberIds.length)`。
2. 余数按成员稳定顺序分配。
3. 所有成员承担金额之和必须等于总金额。

### 净余额算法

```text
balanceCents = paidCents - owedCents
```

- `balanceCents > 0`：该成员应收钱。
- `balanceCents < 0`：该成员应付钱。
- `balanceCents = 0`：已平。

### 最简转账算法

1. 将成员分为债务人和债权人。
2. 债务人按欠款金额从大到小排序。
3. 债权人按应收金额从大到小排序。
4. 双指针匹配，生成 `min(debt, credit)` 的转账。
5. 一方归零后移动指针。

### 必须测试

1. 三人平分，一人付款。
2. 两笔支出互相抵消。
3. 100 元三人平分，处理 1 分余数。
4. 指定成员平分。
5. 无支出。

---

## 9. 文件结构建议

```text
src/
  app/
    page.tsx
    groups/
      page.tsx
      new/page.tsx
      [groupId]/
        page.tsx
        expenses/new/page.tsx
        settlement/page.tsx
        settings/page.tsx
  components/
    app-shell.tsx
    marketing/
    groups/
    expenses/
    settlement/
    poster/
    ui/
  features/
    groups/
      actions.ts
      queries.ts
      schemas.ts
      types.ts
    expenses/
      actions.ts
      queries.ts
      schemas.ts
      types.ts
  lib/
    supabase/
      client.ts
      server.ts
      types.ts
    money.ts
    split.ts
    settlement.ts
    constants.ts
    utils.ts
  test/
    settlement.test.ts
```

---

## 10. 开发阶段

### Phase 1：项目初始化与设计系统

目标：搭建独立 Faira 项目，保持独立的产品定位、视觉风格和实现方式。

验收：

- 独立 Next.js 项目创建完成。
- 项目名为 faira。
- Landing Page 静态版完成。
- 主题、字体、基础组件完成。
- `npm run lint` 通过。

### Phase 2：Supabase 数据模型

目标：创建数据库 schema 并接入数据读写。

验收：

- Supabase client 配置完成。
- SQL schema 准备完成。
- 可以创建账本和成员。
- 可以读取账本列表。

### Phase 3：添加支出

目标：完成支出录入闭环。

验收：

- 支出可以写入数据库。
- 参与人分摊金额正确。
- 支出列表可展示。
- 金额使用 cents 存储。

### Phase 4：Dashboard 与结算

目标：计算并展示总消费、人均、净余额、最简转账路径。

验收：

- 算法单元测试通过。
- Dashboard 数据正确。
- Settlement 页面展示清楚。

### Phase 5：结算海报

目标：生成 9:16 结算海报并下载。

验收：

- 海报包含账本名称、总消费、人均、余额、转账路径、日期、品牌标识。
- 使用 html-to-image 生成 PNG。
- 移动端预览正常。

### Phase 6：PWA 与上线打磨

目标：达到可分享测试版本。

验收：

- PWA manifest 生效。
- Loading、Empty、Error 状态完整。
- Vercel 可部署。
- 手机端核心路径顺滑。

---

## 11. 下一步建议

推荐下一步创建独立项目目录：

```text
<repository-root>
```

不要把任何外部项目直接二改为 Faira。可以参考通用产品思路，但 Faira 应保持独立的 Next.js 代码库、产品定位、视觉风格和实现方式。

下一步执行顺序：

1. 初始化 Faira Next.js 项目。
2. 安装和配置 shadcn/ui。
3. 建立主题和字体。
4. 完成 Landing Page。
5. 再进入 Supabase 数据接入。
