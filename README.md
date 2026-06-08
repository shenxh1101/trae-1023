# CRM 客户关系管理后端服务

供销售系统和客服系统通过接口统一维护客户资料的后端服务。

## 技术栈

- **框架**: NestJS + TypeScript
- **ORM**: Prisma
- **数据库**: MySQL
- **认证**: JWT (Passport)
- **API文档**: Swagger
- **验证**: class-validator + class-transformer

## 核心能力

### 1. 客户档案管理
- 新增客户
- 合并重复客户
- 设置客户来源和标签
- 分配客户负责人
- 客户列表查询、详情、更新、删除

### 2. 线索池管理
- 新增线索
- 线索分配（单条/批量）
- 线索退回到线索池
- 线索转为正式客户
- 线索列表查询、详情、更新、删除

### 3. 跟进记录管理
- 电话跟进
- 拜访记录
- 邮件跟进
- 附件支持
- 跟进记录统计

### 4. 商机阶段管理
- 维护商机金额
- 设置预计成交日期
- 商机阶段变更（含历史记录）
- 阶段：初步接触 → 需求分析 → 方案报价 → 商务谈判 → 成交/流失

### 5. 任务提醒管理
- 任务创建、更新、完成
- 批量生成回访提醒任务
- 任务优先级管理
- 我的任务概览

### 6. 统计查询
- **销售漏斗**: 按阶段统计商机数量、金额、转化率
- **客户活跃度**: 跟进频次、商机数量综合评估客户活跃度
- **个人业绩概览**: 客户数、线索数、成单数、成交额、排行榜
- **工作台**: 关键指标、待办任务、月度趋势

## 快速开始

### 1. 环境准备

- Node.js >= 16
- MySQL >= 5.7

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env` 文件并修改数据库连接信息：

```env
DATABASE_URL="mysql://username:password@localhost:3306/crm_db"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=3000
```

### 4. 初始化数据库

```bash
# 生成 Prisma Client
npm run prisma:generate

# 执行数据库迁移
npm run prisma:migrate:dev
```

### 5. 初始化管理员账号

调用接口初始化管理员：
```
POST /api/auth/init-admin
```

默认管理员账号：
- 用户名: `admin`
- 密码: `123456`

### 6. 启动服务

```bash
# 开发模式
npm run start:dev

# 生产模式
npm run build
npm run start:prod
```

### 7. 访问 API 文档

启动服务后访问：
- Swagger UI: http://localhost:3000/api-docs
- API 基础路径: http://localhost:3000/api

## API 接口列表

### 认证接口
| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | /api/auth/login | 用户登录 | 公开 |
| POST | /api/auth/register | 用户注册 | 公开 |
| POST | /api/auth/init-admin | 初始化管理员 | 公开 |
| GET | /api/auth/profile | 获取当前用户信息 | 需要登录 |

### 客户档案接口
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/customers | 新增客户 |
| GET | /api/customers | 查询客户列表 |
| GET | /api/customers/:id | 获取客户详情 |
| PATCH | /api/customers/:id | 更新客户信息 |
| DELETE | /api/customers/:id | 删除客户 |
| POST | /api/customers/merge | 合并重复客户 |
| POST | /api/customers/:id/assign | 分配客户负责人 |

### 线索池接口
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/leads | 新增线索 |
| GET | /api/leads | 查询线索列表 |
| GET | /api/leads/:id | 获取线索详情 |
| PATCH | /api/leads/:id | 更新线索信息 |
| DELETE | /api/leads/:id | 删除线索 |
| POST | /api/leads/:id/assign | 分配线索 |
| POST | /api/leads/:id/return | 退回线索到线索池 |
| POST | /api/leads/:id/convert | 线索转为正式客户 |
| POST | /api/leads/batch-assign | 批量分配线索 |

### 跟进记录接口
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/follow-ups | 新增跟进记录 |
| GET | /api/follow-ups | 查询跟进记录列表 |
| GET | /api/follow-ups/stats | 跟进统计 |
| GET | /api/follow-ups/:id | 获取跟进记录详情 |
| PATCH | /api/follow-ups/:id | 更新跟进记录 |
| DELETE | /api/follow-ups/:id | 删除跟进记录 |

### 商机阶段接口
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/opportunities | 新增商机 |
| GET | /api/opportunities | 查询商机列表 |
| GET | /api/opportunities/:id | 获取商机详情 |
| PATCH | /api/opportunities/:id | 更新商机信息 |
| POST | /api/opportunities/:id/change-stage | 变更商机阶段 |
| GET | /api/opportunities/:id/stage-history | 获取阶段变更历史 |
| DELETE | /api/opportunities/:id | 删除商机 |

### 任务提醒接口
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/tasks | 新增任务 |
| POST | /api/tasks/generate-return-visit | 批量生成回访任务 |
| GET | /api/tasks | 查询任务列表 |
| GET | /api/tasks/my | 获取我的任务 |
| GET | /api/tasks/:id | 获取任务详情 |
| PATCH | /api/tasks/:id | 更新任务 |
| POST | /api/tasks/:id/complete | 完成任务 |
| DELETE | /api/tasks/:id | 删除任务 |

### 统计查询接口
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/statistics/sales-funnel | 销售漏斗统计 |
| GET | /api/statistics/customer-activity | 客户活跃度分析 |
| GET | /api/statistics/personal-performance | 个人业绩概览 |
| GET | /api/statistics/dashboard | 工作台数据概览 |

## 统一响应格式

所有接口返回统一格式：

```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 项目结构

```
src/
├── auth/                    # 认证模块
├── customer/                # 客户档案模块
├── lead/                    # 线索池模块
├── follow-up/               # 跟进记录模块
├── opportunity/             # 商机阶段模块
├── task/                    # 任务提醒模块
├── statistics/              # 统计查询模块
├── prisma/                  # Prisma 服务
├── common/                  # 公共组件
│   ├── decorators/          # 装饰器
│   ├── guards/              # 守卫
│   ├── filters/             # 过滤器
│   └── interceptors/        # 拦截器
├── app.module.ts            # 根模块
└── main.ts                  # 入口文件
prisma/
├── schema.prisma            # 数据库模型
└── migrations/              # 数据库迁移
```

## 数据模型

### 核心实体关系

```
User (用户)
  ├── Customer (客户) - 1:N
  ├── Lead (线索) - 1:N
  ├── FollowUp (跟进记录) - 1:N
  ├── Opportunity (商机) - 1:N
  └── Task (任务) - 1:N

Customer (客户)
  ├── Lead (线索) - 1:N
  ├── FollowUp (跟进记录) - 1:N
  ├── Opportunity (商机) - 1:N
  └── Task (任务) - 1:N

Opportunity (商机)
  └── OpportunityStageHistory (阶段历史) - 1:N
```

## 枚举定义

### UserRole (用户角色)
- `ADMIN` - 管理员
- `SALES` - 销售
- `CUSTOMER_SERVICE` - 客服

### CustomerSource (客户/线索来源)
- `ONLINE_AD` - 网络广告
- `REFERRAL` - 转介绍
- `COLD_CALL` - 电话开发
- `EXHIBITION` - 展会
- `WEBSITE` - 官网
- `OTHER` - 其他

### OpportunityStage (商机阶段)
- `INITIAL_CONTACT` - 初步接触
- `REQUIREMENT_ANALYSIS` - 需求分析
- `PROPOSAL` - 方案报价
- `NEGOTIATION` - 商务谈判
- `CLOSED_WON` - 成交
- `CLOSED_LOST` - 流失

## 开发说明

### 添加新模块

1. 在 `src/` 下创建模块目录
2. 创建 `dto/`, `*.module.ts`, `*.controller.ts`, `*.service.ts`
3. 在 `app.module.ts` 中导入新模块

### 数据库变更

1. 修改 `prisma/schema.prisma`
2. 执行 `npm run prisma:migrate:dev` 创建迁移
3. 执行 `npm run prisma:generate` 生成类型
