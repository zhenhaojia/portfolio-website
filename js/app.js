// 主应用 JavaScript 文件

// 应用状态管理
const AppState = {
    isLoading: false,
    currentFilter: 'all',
    projects: [],
    categories: [],
    messages: []
};

// 移动端菜单切换
document.addEventListener('DOMContentLoaded', () => {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });
    }
    
    // 点击页面其他地方关闭菜单
    document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        }
    });
});

// 页面切换事件监听
window.addEventListener('pageChanged', async (e) => {
    const page = e.detail.page;
    
    switch(page) {
        case 'home':
            await loadFeaturedProjects();
            break;
        case 'projects':
            await loadProjectsAndCategories();
            break;
        case 'messages':
            await loadMessages();
            await loadProjectOptions();
            break;
    }
});

// 加载精选项目
async function loadFeaturedProjects() {
    const container = document.getElementById('featured-projects-grid');
    if (!container) return;
    
    try {
        AppState.isLoading = true;
        
        // 使用 window.supabase 确保能访问到全局变量
        const supabaseClient = window.supabase || supabase;
        
        if (!supabaseClient) {
            throw new Error('Supabase 客户端未初始化');
        }
        
        const { data, error } = await supabaseClient
            .from('projects')
            .select(`
                *,
                categories (name, color)
            `)
            .eq('featured', true)
            .order('display_order', { ascending: true })
            .limit(6);
            
        if (error) throw error;
        
        AppState.projects = data || [];
        renderFeaturedProjects(data || []);
        
    } catch (error) {
        console.error('加载精选项目失败:', error);
        Utils.showNotification('加载精选项目失败', 'error');
    } finally {
        AppState.isLoading = false;
    }
}

// 渲染精选项目
function renderFeaturedProjects(projects) {
    const container = document.getElementById('featured-projects-grid');
    if (!container) return;
    
    if (projects.length === 0) {
        container.innerHTML = '<p class="no-projects">暂无精选作品</p>';
        return;
    }
    
    container.innerHTML = projects.map(project => createProjectCard(project)).join('');
    
    // 绑定点击事件
    container.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', () => {
            const projectId = card.dataset.projectId;
            showProjectModal(projectId);
        });
    });
}

// 创建项目卡片HTML
function createProjectCard(project) {
    const category = project.categories || {};
    const statusClass = project.status || 'completed';
    const statusText = {
        completed: '已完成',
        in_progress: '进行中',
        planned: '计划中'
    }[statusClass] || '已完成';
    
    return `
        <div class="project-card" data-project-id="${project.id}">
            <div class="project-image">
                ${project.image_url ? 
                    `<img src="${project.image_url}" alt="${project.title}" style="width:100%; height:100%; object-fit:cover;">` :
                    `<i class="fas fa-code"></i>`
                }
            </div>
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${Utils.truncateText(project.description || '', 80)}</p>
                <div class="project-meta">
                    <span class="project-category" style="background-color: ${category.color || '#3B82F6'}20; color: ${category.color || '#3B82F6'};">
                        ${category.name || '未分类'}
                    </span>
                    <span class="project-status ${statusClass}">${statusText}</span>
                </div>
                ${project.technologies && project.technologies.length > 0 ? `
                    <div class="project-tech">
                        ${project.technologies.slice(0, 3).map(tech => 
                            `<span class="tech-tag">${tech}</span>`
                        ).join('')}
                        ${project.technologies.length > 3 ? 
                            `<span class="tech-tag">+${project.technologies.length - 3}</span>` : ''
                        }
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// 显示项目详情模态框
function showProjectModal(projectId) {
    const project = AppState.projects.find(p => p.id === projectId);
    if (!project) return;
    
    const modal = document.getElementById('project-modal');
    const modalBody = document.getElementById('modal-body');
    
    if (!modal || !modalBody) return;
    
    const category = project.categories || {};
    const statusText = {
        completed: '已完成',
        in_progress: '进行中',
        planned: '计划中'
    }[project.status] || '已完成';
    
    modalBody.innerHTML = `
        <h2>${project.title}</h2>
        <div class="project-modal-meta">
            <span class="project-category" style="background-color: ${category.color || '#3B82F6'}20; color: ${category.color || '#3B82F6'};">
                ${category.name || '未分类'}
            </span>
            <span class="project-status ${project.status}">${statusText}</span>
        </div>
        
        ${project.image_url ? `
            <div class="project-modal-image">
                <img src="${project.image_url}" alt="${project.title}" style="width:100%; border-radius:8px;">
            </div>
        ` : ''}
        
        <div class="project-modal-description">
            <h3>项目描述</h3>
            <p>${project.description || ''}</p>
            ${project.long_description ? `<p>${project.long_description}</p>` : ''}
        </div>
        
        ${project.technologies && project.technologies.length > 0 ? `
            <div class="project-modal-tech">
                <h3>技术栈</h3>
                <div class="tech-list">
                    ${project.technologies.map(tech => 
                        `<span class="tech-tag">${tech}</span>`
                    ).join('')}
                </div>
            </div>
        ` : ''}
        
        <div class="project-modal-links">
            <h3>相关链接</h3>
            <div class="link-buttons">
                ${project.demo_url ? 
                    `<a href="${project.demo_url}" target="_blank" class="btn btn-primary">
                        <i class="fas fa-external-link-alt"></i> 在线演示
                    </a>` : ''
                }
                ${project.github_url ? 
                    `<a href="${project.github_url}" target="_blank" class="btn btn-outline">
                        <i class="fab fa-github"></i> 源代码
                    </a>` : ''
                }
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// 关闭模态框
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('project-modal');
    const modalClose = document.querySelector('.modal-close');
    
    if (modal && modalClose) {
        modalClose.addEventListener('click', () => {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        });
        
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
        
        // ESC键关闭模态框
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    }
});

// 平滑滚动
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// 添加滚动动画
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
        }
    });
}, observerOptions);

// 监听需要动画的元素
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.feature-card, .project-card');
    animateElements.forEach(el => observer.observe(el));
});

// 添加动画CSS
const style = document.createElement('style');
style.textContent = `
    .animate-in {
        animation: fadeInUp 0.6s ease forwards;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .no-projects {
        text-align: center;
        color: var(--text-muted);
        font-style: italic;
        padding: 2rem;
    }
    
    .project-modal-meta {
        display: flex;
        gap: 1rem;
        margin: 1rem 0;
    }
    
    .project-modal-image {
        margin: 1.5rem 0;
    }
    
    .project-modal-description,
    .project-modal-tech,
    .project-modal-links {
        margin: 1.5rem 0;
    }
    
    .project-modal-description h3,
    .project-modal-tech h3,
    .project-modal-links h3 {
        margin-bottom: 0.75rem;
        color: var(--dark-color);
    }
    
    .tech-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
    }
    
    .link-buttons {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
    }
    
    @media (max-width: 768px) {
        .link-buttons {
            flex-direction: column;
        }
        
        .project-modal-meta {
            flex-direction: column;
            gap: 0.5rem;
        }
    }
`;
document.head.appendChild(style);