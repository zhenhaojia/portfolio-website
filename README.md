# 个人作品集展示平台

一个现代化的个人作品集展示网站，使用 Supabase 作为后端数据库，Netlify 作为前端部署平台。

## 🚀 功能特性

- **3个独立页面**：
  - 🏠 **首页** - 个人简介和精选作品展示
  - 💼 **作品展示** - 完整的项目作品库，支持分类筛选和搜索
  - 💬 **留言板** - 访客互动交流功能

- **3张数据表**：
  - `categories` - 项目分类表
  - `projects` - 作品项目表  
  - `messages` - 留言表

- **核心功能**：
  - 响应式设计，适配各种设备
  - 项目分类筛选和搜索功能
  - 留言表单验证和提交
  - 模态框显示项目详情
  - 平滑动画和交互效果

## 🛠️ 技术栈

### 前端
- HTML5 + CSS3 + Vanilla JavaScript
- 响应式设计
- Font Awesome 图标库

### 后端
- Supabase (数据库和实时功能)
- RESTful API

### 部署
- Netlify (静态网站托管)

## 📦 项目结构

```
├── index.html              # 主页面
├── styles/
│   └── main.css            # 主样式文件
├── js/
│   ├── config.js           # 配置文件
│   ├── app.js              # 主应用逻辑
│   ├── projects.js         # 项目展示逻辑
│   └── messages.js         # 留言板逻辑
├── supabase/
│   └── schema.sql          # 数据库结构
├── netlify.toml            # Netlify 配置
├── package.json            # 项目配置
└── README.md               # 项目说明
```

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd portfolio-website
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置 Supabase

1. 在 [Supabase](https://supabase.com) 创建新项目
2. 在项目设置中获取 URL 和 Anonymous Key
3. 打开 `js/config.js` 文件，替换配置：

```javascript
const SUPABASE_CONFIG = {
    url: 'YOUR_SUPABASE_URL',  // 替换为你的 Supabase URL
    anonKey: 'YOUR_SUPABASE_ANON_KEY'  // 替换为你的 Supabase Anonymous Key
};
```

### 4. 创建数据库表

在 Supabase 的 SQL 编辑器中执行 `supabase/schema.sql` 文件中的SQL语句，创建所需的数据表。

### 5. 本地开发

```bash
# 使用 Netlify CLI
npm run dev

# 或使用 Python 简单服务器
npm run serve
```

访问 `http://localhost:8000` 查看网站。

## 🌐 部署到 Netlify

### 方法一：拖拽部署（最简单）

1. 将整个项目文件夹压缩
2. 登录 [Netlify](https://netlify.com)
3. 拖拽压缩文件到部署区域

### 方法二：Git 集成

1. 将代码推送到 GitHub/GitLab
2. 在 Netlify 中连接代码仓库
3. 配置构建设置：
   - 构建命令：`npm run build`
   - 发布目录：`.`

### 方法三：Netlify CLI

```bash
# 登录 Netlify
npx netlify login

# 部署到生产环境
npm run deploy
```

## 📊 数据库设计

### categories 表
```sql
- id (UUID, Primary Key)
- name (VARCHAR(100)) - 分类名称
- description (TEXT) - 分类描述
- color (VARCHAR(7)) - 分类颜色
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### projects 表
```sql
- id (UUID, Primary Key)
- title (VARCHAR(200)) - 项目标题
- description (TEXT) - 项目描述
- long_description (TEXT) - 详细描述
- image_url (VARCHAR(500)) - 项目图片
- demo_url (VARCHAR(500)) - 演示链接
- github_url (VARCHAR(500)) - 源码链接
- technologies (TEXT[]) - 技术栈数组
- category_id (UUID) - 分类ID（外键）
- featured (BOOLEAN) - 是否精选
- status (VARCHAR(20)) - 项目状态
- display_order (INTEGER) - 显示顺序
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### messages 表
```sql
- id (UUID, Primary Key)
- name (VARCHAR(100)) - 留言者姓名
- email (VARCHAR(255)) - 邮箱
- website (VARCHAR(255)) - 网站
- content (TEXT) - 留言内容
- project_id (UUID) - 相关项目ID（外键）
- is_approved (BOOLEAN) - 是否审核通过
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## 🎨 自定义配置

### 添加新项目

可以通过 Supabase 后台直接添加项目数据，或在前端代码中扩展管理功能。

### 修改样式

主要样式在 `styles/main.css` 文件中，使用 CSS 变量定义主题色彩：

```css
:root {
    --primary-color: #3B82F6;
    --secondary-color: #10B981;
    --accent-color: #F59E0B;
    /* ... */
}
```

### 添加新页面

1. 在 `index.html` 中添加新的页面结构
2. 在 `styles/main.css` 中添加页面样式
3. 在 `js/` 目录下创建对应的 JavaScript 文件
4. 在导航栏中添加页面链接

## 🔧 开发工具

```bash
# 代码检查
npm run lint

# 自动修复代码格式
npm run lint:fix

# 启动本地开发服务器
npm run dev
```

## 📱 响应式设计

网站采用移动优先的设计原则，支持：
- 📱 手机设备 (< 768px)
- 📟 平板设备 (768px - 1024px)
- 💻 桌面设备 (> 1024px)

## 🔒 安全特性

- 输入验证和过滤
- XSS 防护
- CSRF 保护
- 安全头部设置
- 内容安全策略

## 📈 性能优化

- 图片懒加载
- CSS/JS 文件压缩
- 静态资源缓存
- 响应式图片

## 🤝 贡献指南

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [Supabase](https://supabase.com) - 后端服务
- [Netlify](https://netlify.com) - 部署平台
- [Font Awesome](https://fontawesome.com) - 图标库

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 📧 Email: your.email@example.com
- 🐙 GitHub: [your-github-username](https://github.com/your-github-username)
- 🌐 Website: [your-website.com](https://your-website.com)