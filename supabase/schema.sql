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