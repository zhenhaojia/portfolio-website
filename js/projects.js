// 作品展示页面 JavaScript

// 加载项目和分类数据
async function loadProjectsAndCategories() {
    await Promise.all([
        loadCategories(),
        loadProjects()
    ]);
}

// 加载分类数据
async function loadCategories() {
    try {
        AppState.isLoading = true;
        
        // 使用 window.supabase 确保能访问到全局变量
        const supabaseClient = window.supabase || supabase;
        
        if (!supabaseClient) {
            throw new Error('Supabase 客户端未初始化');
        }
        
        const { data, error } = await supabaseClient
            .from('categories')
            .select('*')
            .order('name');
            
        if (error) throw error;
        
        AppState.categories = data || [];
        renderCategoryFilters(data || []);
        
    } catch (error) {
        console.error('加载分类失败:', error);
        Utils.showNotification('加载分类失败', 'error');
    } finally {
        AppState.isLoading = false;
    }
}

// 渲染分类筛选器
function renderCategoryFilters(categories) {
    const container = document.getElementById('category-filters');
    if (!container) return;
    
    const filterButtons = categories.map(category => `
        <button class="filter-btn" data-filter="${category.id}" data-color="${category.color}">
            ${category.name}
        </button>
    `).join('');
    
    container.innerHTML = filterButtons;
    
    // 绑定筛选事件
    container.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const filterValue = btn.getAttribute('data-filter');
            setActiveFilter(btn, filterValue);
        });
    });
}

// 设置激活的筛选器
function setActiveFilter(activeBtn, filterValue) {
    // 移除所有激活状态
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 设置当前激活状态
    activeBtn.classList.add('active');
    AppState.currentFilter = filterValue;
    
    // 重新加载项目
    loadProjects();
}

// 加载项目数据
async function loadProjects() {
    const container = document.getElementById('projects-grid');
    const loadingElement = document.getElementById('projects-loading');
    
    if (!container || !loadingElement) return;
    
    try {
        AppState.isLoading = true;
        
        // 显示加载状态
        container.style.display = 'none';
        loadingElement.style.display = 'block';
        
        // 使用 window.supabase 确保能访问到全局变量
        const supabaseClient = window.supabase || supabase;
        
        if (!supabaseClient) {
            throw new Error('Supabase 客户端未初始化');
        }
        
        let query = supabaseClient
            .from('projects')
            .select(`
                *,
                categories (name, color)
            `)
            .order('display_order', { ascending: true });
        
        // 应用筛选条件
        if (AppState.currentFilter !== 'all') {
            query = query.eq('category_id', AppState.currentFilter);
        }
        
        const { data, error } = await query;
            
        if (error) throw error;
        
        AppState.projects = data || [];
        
        // 延迟显示以避免闪烁
        setTimeout(() => {
            renderProjects(data || []);
            container.style.display = 'grid';
            loadingElement.style.display = 'none';
        }, 300);
        
    } catch (error) {
        console.error('加载项目失败:', error);
        Utils.showNotification('加载项目失败', 'error');
        
        // 显示错误状态
        container.innerHTML = '<div class="error-message">加载失败，请重试</div>';
        container.style.display = 'block';
        loadingElement.style.display = 'none';
    } finally {
        AppState.isLoading = false;
    }
}

// 渲染项目列表
function renderProjects(projects) {
    const container = document.getElementById('projects-grid');
    if (!container) return;
    
    if (projects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-folder-open"></i>
                <h3>暂无项目</h3>
                <p>该分类下还没有项目，或者请检查筛选条件</p>
            </div>
        `;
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
    
    // 添加动画效果
    container.querySelectorAll('.project-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.3s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 50);
    });
}

// 搜索功能
function initSearchFeature() {
    // 创建搜索框
    const projectsHeader = document.querySelector('.projects-header .container');
    if (!projectsHeader) return;
    
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-container';
    searchContainer.innerHTML = `
        <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" id="project-search" placeholder="搜索项目名称或描述...">
            <button id="search-clear" class="search-clear" style="display:none;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // 插入到筛选器后面
    const filtersContainer = document.querySelector('.projects-filters');
    if (filtersContainer) {
        filtersContainer.parentNode.insertBefore(searchContainer, filtersContainer.nextSibling);
    }
    
    // 绑定搜索事件
    const searchInput = document.getElementById('project-search');
    const clearButton = document.getElementById('search-clear');
    
    if (searchInput && clearButton) {
        let searchTimeout;
        
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.trim();
            
            // 显示/隐藏清除按钮
            clearButton.style.display = searchTerm ? 'block' : 'none';
            
            // 防抖搜索
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                performSearch(searchTerm);
            }, 300);
        });
        
        clearButton.addEventListener('click', () => {
            searchInput.value = '';
            clearButton.style.display = 'none';
            loadProjects(); // 重新加载所有项目
        });
    }
}

// 执行搜索
async function performSearch(searchTerm) {
    if (!searchTerm) {
        loadProjects();
        return;
    }
    
    const container = document.getElementById('projects-grid');
    const loadingElement = document.getElementById('projects-loading');
    
    if (!container || !loadingElement) return;
    
    try {
        AppState.isLoading = true;
        
        // 显示加载状态
        container.style.display = 'none';
        loadingElement.style.display = 'block';
        
        // 使用 window.supabase 确保能访问到全局变量
        const supabaseClient = window.supabase || supabase;
        
        if (!supabaseClient) {
            throw new Error('Supabase 客户端未初始化');
        }
        
        let query = supabaseClient
            .from('projects')
            .select(`
                *,
                categories (name, color)
            `)
            .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
            .order('display_order', { ascending: true });
        
        // 应用分类筛选
        if (AppState.currentFilter !== 'all') {
            query = query.eq('category_id', AppState.currentFilter);
        }
        
        const { data, error } = await query;
            
        if (error) throw error;
        
        setTimeout(() => {
            renderProjects(data || []);
            container.style.display = 'grid';
            loadingElement.style.display = 'none';
            
            // 显示搜索结果数量
            const resultCount = data?.length || 0;
            if (searchTerm) {
                Utils.showNotification(`找到 ${resultCount} 个相关项目`, 'success');
            }
        }, 300);
        
    } catch (error) {
        console.error('搜索失败:', error);
        Utils.showNotification('搜索失败', 'error');
        
        container.innerHTML = '<div class="error-message">搜索失败，请重试</div>';
        container.style.display = 'block';
        loadingElement.style.display = 'none';
    } finally {
        AppState.isLoading = false;
    }
}

// 排序功能
function initSortFeature() {
    const projectsHeader = document.querySelector('.projects-header .container');
    if (!projectsHeader) return;
    
    const sortContainer = document.createElement('div');
    sortContainer.className = 'sort-container';
    sortContainer.innerHTML = `
        <div class="sort-box">
            <label for="project-sort">排序方式:</label>
            <select id="project-sort">
                <option value="order">默认排序</option>
                <option value="name">按名称</option>
                <option value="date">按创建时间</option>
                <option value="status">按状态</option>
            </select>
        </div>
    `;
    
    // 插入到搜索框后面
    const searchContainer = document.querySelector('.search-container');
    if (searchContainer) {
        searchContainer.parentNode.insertBefore(sortContainer, searchContainer.nextSibling);
    }
    
    // 绑定排序事件
    const sortSelect = document.getElementById('project-sort');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            sortProjects(e.target.value);
        });
    }
}

// 排序项目
function sortProjects(sortBy) {
    let sortedProjects = [...AppState.projects];
    
    switch(sortBy) {
        case 'name':
            sortedProjects.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'date':
            sortedProjects.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            break;
        case 'status':
            const statusOrder = { completed: 0, in_progress: 1, planned: 2 };
            sortedProjects.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
            break;
        case 'order':
        default:
            sortedProjects.sort((a, b) => a.display_order - b.display_order);
            break;
    }
    
    renderProjects(sortedProjects);
}

// 页面初始化
document.addEventListener('DOMContentLoaded', () => {
    // 等待页面切换到projects页面时初始化功能
    window.addEventListener('pageChanged', (e) => {
        if (e.detail.page === 'projects') {
            setTimeout(() => {
                initSearchFeature();
                initSortFeature();
            }, 100);
        }
    });
});

// 添加样式
const projectStyles = document.createElement('style');
projectStyles.textContent = `
    .search-container {
        margin: 2rem 0;
    }
    
    .search-box {
        position: relative;
        max-width: 500px;
        margin: 0 auto;
    }
    
    .search-box i {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        color: var(--text-muted);
    }
    
    .search-box input {
        width: 100%;
        padding: 0.75rem 1rem 0.75rem 2.5rem;
        border: 2px solid var(--border-color);
        border-radius: var(--radius-md);
        font-size: 1rem;
        transition: var(--transition);
    }
    
    .search-box input:focus {
        outline: none;
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
    
    .search-clear {
        position: absolute;
        right: 0.5rem;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        padding: 0.5rem;
        border-radius: var(--radius-sm);
        transition: var(--transition);
    }
    
    .search-clear:hover {
        background: var(--light-color);
        color: var(--text-color);
    }
    
    .sort-container {
        margin: 1rem 0;
    }
    
    .sort-box {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
    }
    
    .sort-box label {
        font-weight: 500;
        color: var(--text-color);
    }
    
    .sort-box select {
        padding: 0.5rem 1rem;
        border: 2px solid var(--border-color);
        border-radius: var(--radius-md);
        font-size: 0.875rem;
        background: white;
        cursor: pointer;
        transition: var(--transition);
    }
    
    .sort-box select:focus {
        outline: none;
        border-color: var(--primary-color);
    }
    
    .empty-state {
        text-align: center;
        padding: 4rem 2rem;
        color: var(--text-muted);
        grid-column: 1 / -1;
    }
    
    .empty-state i {
        font-size: 4rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
    
    .empty-state h3 {
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
        color: var(--text-color);
    }
    
    .error-message {
        text-align: center;
        padding: 2rem;
        color: var(--danger-color);
        grid-column: 1 / -1;
    }
    
    @media (max-width: 768px) {
        .sort-box {
            flex-direction: column;
            gap: 0.25rem;
        }
        
        .projects-filters {
            justify-content: center;
        }
    }
`;
document.head.appendChild(projectStyles);