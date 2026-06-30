# Insight Radar

> 多源聚合 + AI 分析 + 实时推送的热点监控工具

Insight Radar 自动从 Twitter、Bing、HackerNews、搜狗、B 站、微博等多个信息源抓取内容，利用 AI 进行真假识别和相关性分析，并通过 WebSocket 实时推送和邮件通知。热点监控能力同时封装为 Agent Skills，可在 Cursor、VSCode Copilot、Claude Code 等 AI 编程工具中直接使用。

## 功能特性

1. **关键词监控** — 配置监控关键词，支持激活 / 暂停
2. **多源抓取** — 从 8+ 数据源自动抓取，AI 进行查询扩展、真假识别、相关性分析和智能摘要
3. **筛选排序** — 按来源、重要性、时间范围筛选，按热度、相关性、时间排序
4. **全网搜索** — 输入关键词从多个数据源聚合搜索
5. **实时通知** — WebSocket 实时推送 + 邮件通知
6. **Agent Skills** — 安装后在 Cursor、VSCode Copilot、Claude Code 中直接使用

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 19 + Vite + TailwindCSS 4 + Framer Motion |
| 后端 | Node.js + Express 5 |
| 数据库 | SQLite + Prisma |
| AI 服务 | OpenRouter API |
| 定时任务 | node-cron |
| 实时通信 | Socket.io |
| 邮件 | Nodemailer |

## 快速开始

### 前置条件

- Node.js ≥ 18（推荐 20 LTS）
- 一个 [OpenRouter API Key](https://openrouter.ai/settings/keys)（必需，用于 AI 分析）

### 1. 克隆并安装依赖

```bash
git clone <your-repo-url>
cd Insight-Radar

# 后端
cd server
npm install
npx prisma generate
npx prisma db push

# 前端
cd ../client
npm install
```

### 2. 配置环境变量

```bash
cp server/.env.example server/.env
```

编辑 `server/.env`，至少填入 OpenRouter API Key：

```bash
OPENROUTER_API_KEY=sk-or-v1-你的key
# Twitter API Key（可选）
TWITTER_API_KEY=你的key
```

### 3. 启动服务（两个终端）

```bash
# 终端 1：启动后端（端口 3001）
cd server && npm run dev

# 终端 2：启动前端（端口 5173）
cd client && npm run dev
```

访问 **http://localhost:5173**，输入关键词即可开始监控热点。

| 服务 | 地址 |
|------|------|
| 前端页面 | http://localhost:5173 |
| 后端 API | http://localhost:3001 |
| 数据库管理 | `cd server && npx prisma studio`（可选） |

## 文档

- [本地运行指南](docs/LOCAL_SETUP.md)
- [项目说明](docs/README.md)
- [需求文档](docs/REQUIREMENTS.md)
- [API 集成说明](docs/API_INTEGRATION.md)

## License

ISC
