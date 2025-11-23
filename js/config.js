// Supabase 配置
// 请替换为你的 Supabase 项目配置
const SUPABASE_CONFIG = {
    url: 'https://esshflxehlcvfnfkxghc.supabase.co',  // 替换为你的 Supabase URL
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzc2hmbHhlaGxjdmZuZmt4Z2hjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4NjM5NDgsImV4cCI6MjA3OTQzOTk0OH0.VOKjq6z0elSRXC1QxKhpV21v-wCMvcQHNGb1EgB3HDE'  // 替换为你的 Supabase Anonymous Key
};

// 应用配置
const APP_CONFIG = {
    name: '个人作品集展示平台',
    version: '1.0.0',
    description: '展示个人项目作品和技术能力的平台'
};

// 初始化 Supabase 客户端
let supabase;

function initSupabase() {
    // 如果已经初始化过，直接返回
    if (typeof supabase !== 'undefined' && supabase !== null) {
        return supabase;
    }
    
    // 检查 Supabase 库是否已加载
    if (typeof window.supabase === 'undefined') {
        console.error('Supabase 库未加载，使用模拟数据');
        supabase = createMockSupabase();
        window.supabase = supabase;
        return supabase;
    }
    
    // 检查配置是否有效
    if (SUPABASE_CONFIG.url === 'YOUR_SUPABASE_URL' || 
        SUPABASE_CONFIG.anonKey === 'YOUR_SUPABASE_ANON_KEY') {
        console.warn('请配置正确的 Supabase URL 和 Anonymous Key，使用模拟数据');
        supabase = createMockSupabase();
        window.supabase = supabase;
        return supabase;
    }
    
    try {
        console.log('正在初始化 Supabase 客户端...');
        console.log('URL:', SUPABASE_CONFIG.url);
        console.log('Key configured:', SUPABASE_CONFIG.anonKey ? 'Yes' : 'No');
        
        const client = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        supabase = client;
        window.supabase = client;
        console.log('Supabase 客户端初始化成功');
        
        // 测试连接
        testSupabaseConnection();
        return supabase;
    } catch (error) {
        console.error('Supabase 初始化失败，使用模拟数据:', error);
        supabase = createMockSupabase();
        window.supabase = supabase;
        return supabase;
    }
}

// 测试 Supabase 连接
function testSupabaseConnection() {
    if (!supabase) return;
    
    console.log('测试 Supabase 连接...');
    
    // 使用 window.supabase 确保能访问到全局变量
    const supabaseClient = window.supabase || supabase;
    
    supabaseClient.from('categories').select('count').then(result => {
        if (result.error) {
            console.error('Supabase 连接测试失败:', result.error);
        } else {
            console.log('Supabase 连接测试成功');
        }
    }).catch(error => {
        console.error('Supabase 连接测试异常:', error);
    });
}

// 创建模拟 Supabase 对象用于开发测试
function createMockSupabase() {
    console.log('使用模拟 Supabase 数据进行开发测试');
    
    // 模拟数据
    const mockData = {
        categories: [
            { id: '1', name: 'Web开发', description: '网站和Web应用项目', color: '#3B82F6' },
            { id: '2', name: '移动应用', description: '手机应用开发项目', color: '#10B981' },
            { id: '3', name: '数据分析', description: '数据处理和可视化项目', color: '#F59E0B' },
            { id: '4', name: '人工智能', description: '机器学习和AI相关项目', color: '#EF4444' },
            { id: '5', name: '其他', description: '其他类型的项目', color: '#6B7280' }
        ],
        projects: [
            {
                id: '1',
                title: '个人博客系统',
                description: '基于React和Node.js的现代化博客平台',
                long_description: '一个功能完整的个人博客系统，支持文章发布、评论、标签分类等功能。采用响应式设计，适配各种设备。使用最新的技术栈，包括React 18、Node.js、MongoDB等。',
                image_url: '',
                demo_url: 'https://demo.example.com',
                github_url: 'https://github.com/example/blog',
                technologies: ['React', 'Node.js', 'MongoDB', 'Express'],
                category_id: '1',
                featured: true,
                status: 'completed',
                display_order: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                id: '2',
                title: '任务管理APP',
                description: '跨平台移动任务管理应用',
                long_description: '帮助用户高效管理日常任务的移动应用，支持提醒、分类、进度追踪。使用React Native开发，可同时在iOS和Android上运行。',
                image_url: '',
                demo_url: '',
                github_url: 'https://github.com/example/tasks',
                technologies: ['React Native', 'Firebase', 'Redux'],
                category_id: '2',
                featured: true,
                status: 'completed',
                display_order: 2,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                id: '3',
                title: '销售数据分析',
                description: '企业销售数据可视化仪表板',
                long_description: '为企业管理层提供直观的销售数据分析和预测功能。使用Python进行数据处理，通过Streamlit构建Web界面。',
                image_url: '',
                demo_url: 'https://demo.example.com/analytics',
                github_url: 'https://github.com/example/analytics',
                technologies: ['Python', 'Pandas', 'Matplotlib', 'Streamlit'],
                category_id: '3',
                featured: false,
                status: 'completed',
                display_order: 3,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }
        ],
        messages: [
            {
                id: '1',
                name: '张三',
                email: 'zhangsan@example.com',
                website: 'https://zhangsan.com',
                content: '你的作品很棒！博客系统特别让人印象深刻。',
                project_id: '1',
                is_approved: true,
                created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '2',
                name: '李四',
                email: 'lisi@example.com',
                website: '',
                content: '数据分析项目很有意思，能分享一下具体的实现思路吗？',
                project_id: '3',
                is_approved: true,
                created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
            }
        ]
    };
    
    return {
        from: (table) => ({
            select: (columns = '*') => ({
                eq: (column, value) => ({
                    order: (orderBy, options = {}) => ({
                        limit: (count) => Promise.resolve({
                            data: mockData[table].filter(item => item[column] === value).slice(0, count),
                            error: null
                        }),
                        then: (callback) => {
                            let data = mockData[table].filter(item => item[column] === value);
                            if (options.ascending === false) {
                                data = data.reverse();
                            }
                            return callback({ data, error: null });
                        }
                    }),
                    then: (callback) => callback({
                        data: mockData[table].filter(item => item[column] === value),
                        error: null
                    })
                }),
                order: (orderBy, options = {}) => ({
                    limit: (count) => Promise.resolve({
                        data: mockData[table].slice(0, count),
                        error: null
                    }),
                    then: (callback) => {
                        let data = [...mockData[table]];
                        if (options.ascending === false) {
                            data = data.reverse();
                        }
                        return callback({ data, error: null });
                    }
                }),
                then: (callback) => callback({ data: mockData[table], error: null })
            }),
            insert: (data) => Promise.resolve({
                data: Array.isArray(data) ? data : [data],
                error: null
            })
        }),
        storage: {
            from: () => ({
                getPublicUrl: () => ({ data: { publicUrl: '' } })
            })
        }
    };
}

// 工具函数
const Utils = {
    // 格式化日期
    formatDate: (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            return '1天前';
        } else if (diffDays < 7) {
            return `${diffDays}天前`;
        } else if (diffDays < 30) {
            const weeks = Math.floor(diffDays / 7);
            return `${weeks}周前`;
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    },
    
    // 截断文本
    truncateText: (text, maxLength = 100) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    },
    
    // 生成随机ID
    generateId: () => {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    },
    
    // 显示通知
    showNotification: (message, type = 'success') => {
        const notification = document.getElementById('notification');
        const iconElement = notification.querySelector('.notification-icon');
        const messageElement = notification.querySelector('.notification-message');
        
        // 设置图标
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle'
        };
        
        iconElement.className = `notification-icon ${icons[type] || icons.success}`;
        messageElement.textContent = message;
        
        // 设置类型样式
        notification.className = `notification ${type}`;
        
        // 显示通知
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // 3秒后自动隐藏
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
};

// 页面管理
const PageManager = {
    currentPage: 'home',
    
    // 切换页面
    switchPage: (pageName) => {
        // 隐藏所有页面
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // 移除所有导航激活状态
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // 显示目标页面
        const targetPage = document.getElementById(pageName);
        if (targetPage) {
            targetPage.classList.add('active');
            PageManager.currentPage = pageName;
            
            // 激活对应的导航链接
            const activeNav = document.querySelector(`[data-page="${pageName}"]`);
            if (activeNav) {
                activeNav.classList.add('active');
            }
            
            // 触发页面加载事件
            window.dispatchEvent(new CustomEvent('pageChanged', { detail: { page: pageName } }));
        }
    },
    
    // 初始化
    init: () => {
        // 绑定导航链接
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageName = link.getAttribute('data-page');
                PageManager.switchPage(pageName);
            });
        });
        
        // 处理页面内导航
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-page]')) {
                e.preventDefault();
                const pageName = e.target.getAttribute('data-page');
                PageManager.switchPage(pageName);
            }
        });
        
        // 处理浏览器前进后退
        window.addEventListener('popstate', (e) => {
            const pageName = e.state?.page || 'home';
            PageManager.switchPage(pageName);
        });
    }
};

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    // 初始化 Supabase 并确保赋值给全局变量
    supabase = initSupabase();
    window.supabase = supabase; // 同时赋值给 window.supabase
    
    console.log('全局 supabase 变量状态:', typeof supabase, supabase);
    
    // 初始化页面管理
    PageManager.init();
    
    // 设置初始页面
    PageManager.switchPage('home');
    
    console.log(`${APP_CONFIG.name} v${APP_CONFIG.version} 初始化完成`);
});