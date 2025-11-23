# 🚀 完整部署指南

本指南将手把手教你如何将个人作品集网站部署到 Netlify，包括 Supabase 数据库的设置。

## 📋 部署步骤概览

1. ✅ 创建 GitHub 仓库并推送代码
2. ⏳ 创建 Supabase 项目
3. ⏳ 在 Supabase 中创建数据表
4. ⏳ 获取 Supabase 配置信息并更新代码
5. ⏳ 部署到 Netlify

---

## 第一步：创建 GitHub 仓库并推送代码

### 1.1 创建 GitHub 仓库
1. 访问 [GitHub](https://github.com)
2. 点击右上角的 `+` 号，选择 "New repository"
3. 填写仓库信息：
   - **Repository name**: `portfolio-website` (或你喜欢的名字)
   - **Description**: `个人作品集展示平台`
   - **Public/Private**: 选择 Public（免费用户推荐）
   - **不要勾选** "Add a README file"、"Add .gitignore" 等
4. 点击 "Create repository"

### 1.2 推送代码到 GitHub
创建仓库后，GitHub 会显示快速设置页面。选择 "...or push an existing repository from the command line" 部分，运行以下命令：

```bash
# 如果还没配置 Git 用户信息，先设置：
git config --global user.name "你的用户名"
git config --global user.email "你的邮箱"

# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/portfolio-website.git

# 推送代码
git branch -M main
git push -u origin main
```

> **注意**：如果你之前没有配置 Git 用户信息，需要先配置才能推送代码。

---

## 第二步：创建 Supabase 项目

### 2.1 注册 Supabase 账号
1. 访问 [Supabase](https://supabase.com)
2. 点击 "Start your project" 或 "Sign up"
3. 可以使用 GitHub 账号快速注册（推荐）

### 2.2 创建新项目
1. 登录后，点击 "New project"
2. 选择或创建组织（Organization）
   - 免费用户可以使用默认组织
   - 组织名称可以设置为你的用户名
3. 填写项目信息：
   - **Project Name**: `portfolio-website` 
   - **Database Password**: 创建一个强密码（记住这个密码！）
   - **Region**: 选择离你最近的区域（如 Northeast Asia (Singapore)）
4. 点击 "Create new project"
5. 等待项目创建完成（通常需要 1-2 分钟）

---

## 第三步：在 Supabase 中创建数据表

### 3.1 打开 SQL 编辑器
1. 在 Supabase 项目仪表板中
2. 左侧菜单点击 "SQL Editor"
3. 点击 "New query" 创建新查询

### 3.2 执行 SQL 语句
复制以下内容，粘贴到 SQL 编辑器中：

```sql
-- 个人作品集展示平台数据库设计
-- 包含3张核心表：projects, categories, messages

-- 1. 分类表
CREATE TABLE categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    color VARCHAR(7) DEFAULT '#3B82F6', -- 十六进制颜色代码
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 作品项目表
CREATE TABLE projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    long_description TEXT,
    image_url VARCHAR(500),
    demo_url VARCHAR(500),
    github_url VARCHAR(500),
    technologies TEXT[], -- 技术栈数组
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    featured BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('completed', 'in_progress', 'planned')),
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 留言表
CREATE TABLE messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    content TEXT NOT NULL,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    is_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引以提高查询性能
CREATE INDEX idx_projects_category_id ON projects(category_id);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_display_order ON projects(display_order);
CREATE INDEX idx_messages_project_id ON messages(project_id);
CREATE INDEX idx_messages_is_approved ON messages(is_approved);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- 插入一些初始数据
INSERT INTO categories (name, description, color) VALUES
('Web开发', '网站和Web应用项目', '#3B82F6'),
('移动应用', '手机应用开发项目', '#10B981'),
('数据分析', '数据处理和可视化项目', '#F59E0B'),
('人工智能', '机器学习和AI相关项目', '#EF4444'),
('其他', '其他类型的项目', '#6B7280');

-- 插入示例项目数据
INSERT INTO projects (title, description, long_description, technologies, category_id, featured, status) VALUES
('个人博客系统', '基于React和Node.js的现代化博客平台', '一个功能完整的个人博客系统，支持文章发布、评论、标签分类等功能', ARRAY['React', 'Node.js', 'MongoDB', 'Express'], (SELECT id FROM categories WHERE name = 'Web开发'), TRUE, 'completed'),
('任务管理APP', '跨平台移动任务管理应用', '帮助用户高效管理日常任务的移动应用，支持提醒、分类、进度追踪', ARRAY['React Native', 'Firebase', 'Redux'], (SELECT id FROM categories WHERE name = '移动应用'), TRUE, 'completed'),
('销售数据分析', '企业销售数据可视化仪表板', '为企业管理层提供直观的销售数据分析和预测功能', ARRAY['Python', 'Pandas', 'Matplotlib', 'Streamlit'], (SELECT id FROM categories WHERE name = '数据分析'), FALSE, 'completed');
```

### 3.3 执行 SQL
点击 "Run" 按钮执行 SQL，创建数据表和初始数据。

---

## 第四步：获取 Supabase 配置信息并更新代码

### 4.1 获取项目配置信息
1. 在 Supabase 项目仪表板中
2. 左侧菜单点击 "Settings" → "API"
3. 找到以下信息：
   - **Project URL**: 类似 `https://xxxxxxxx.supabase.co`
   - **anon public**: 匿公钥（以 `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` 开头）

### 4.2 更新配置文件
1. 在你的项目文件夹中，打开 `js/config.js` 文件
2. 找到以下代码：

```javascript
const SUPABASE_CONFIG = {
    url: 'YOUR_SUPABASE_URL',  // 替换为你的 Supabase URL
    anonKey: 'YOUR_SUPABASE_ANON_KEY'  // 替换为你的 Supabase Anonymous Key
};
```

3. 替换为实际的配置信息：

```javascript
const SUPABASE_CONFIG = {
    url: 'https://your-project-id.supabase.co',  // 替换为你的实际 URL
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'  // 替换为你的实际密钥
};
```

### 4.3 提交更改到 Git
```bash
git add js/config.js
git commit -m "Update Supabase configuration"
git push origin main
```

---

## 第五步：部署到 Netlify

### 方法一：Git 集成部署（推荐）

#### 5.1 注册/登录 Netlify
1. 访问 [Netlify](https://netlify.com)
2. 点击 "Sign up" 或 "Log in"
3. 建议使用 GitHub 账号登录（自动授权）

#### 5.2 连接 GitHub 仓库
1. 登录后，点击 "Add new site" → "Import an existing project"
2. 选择 "GitHub"（需要授权）
3. 找到你刚才创建的 `portfolio-website` 仓库，点击 "Import"
4. 配置构建设置：
   - **Build command**: 留空（静态网站不需要构建）
   - **Publish directory**: `.`（根目录）
   - **Functions directory**: 留空
5. 点击 "Show advanced" → **New variable**：
   - **Key**: `NODE_VERSION`
   - **Value**: `18`
6. 点击 "Deploy site"

#### 5.3 等待部署完成
Netlify 会自动：
- 克隆你的代码
- 构建网站（虽然是静态的）
- 部署到全球 CDN
- 分配一个随机域名（如 `amazing-einstein-123456.netlify.app`）

### 方法二：拖拽部署（更简单）

1. 将整个项目文件夹压缩成 ZIP 文件
2. 登录 Netlify
3. 在 Sites 页面，将 ZIP 文件拖拽到部署区域
4. 等待上传和部署完成

---

## 🔧 配置自定义域名（可选）

### 6.1 购买域名
可以从以下平台购买域名：
- 阿里云万网
- 腾讯云
- Namecheap
- GoDaddy

### 6.2 在 Netlify 中配置
1. 在 Netlify 站点设置中，点击 "Domain management"
2. 点击 "Add custom domain"
3. 输入你的域名（如 `yourname.com`）
4. 按照提示配置 DNS 记录
5. 等待 SSL 证书自动生成

---

## ✅ 验证部署

部署完成后，访问你的网站：

1. **首页** - 应该显示欢迎信息和精选项目
2. **作品展示** - 可以查看所有项目，使用筛选和搜索
3. **留言板** - 可以提交留言（会显示模拟数据）

如果遇到问题，检查：
- Supabase 配置是否正确
- 网络连接是否正常
- 浏览器控制台是否有错误信息

---

## 🎉 恭喜！

你的个人作品集网站现在已经成功部署了！🚀

### 下一步可以做的事情：
1. 添加更多项目到数据库
2. 自定义网站样式和颜色
3. 配置自定义域名
4. 添加 Google Analytics 统计
5. 优化 SEO 设置

---

## 🆘 常见问题

### Q: Supabase 连接失败怎么办？
A: 
1. 检查 URL 和密钥是否正确复制
2. 确认 Supabase 项目是否已启动
3. 查看浏览器控制台的错误信息

### Q: Netlify 部署失败？
A:
1. 检查代码是否正确推送到 GitHub
2. 查看 Netlify 的部署日志
3. 确保文件结构正确

### Q: 网站样式显示异常？
A:
1. 清除浏览器缓存
2. 检查 CSS 文件是否正确上传
3. 使用浏览器开发者工具检查样式

### 需要帮助？
如果遇到任何问题，可以：
- 查看 Netlify 和 Supabase 的官方文档
- 联系我获取技术支持
- 在 GitHub 上提交 Issue