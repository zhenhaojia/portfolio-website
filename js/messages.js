// 留言板页面 JavaScript

// 加载留言数据
async function loadMessages() {
    const container = document.getElementById('messages-list');
    const loadingElement = document.getElementById('messages-loading');
    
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
        
        const { data, error } = await supabaseClient
            .from('messages')
            .select(`
                *,
                projects (title)
            `)
            .eq('is_approved', true)
            .order('created_at', { ascending: false })
            .limit(50);
            
        if (error) throw error;
        
        AppState.messages = data || [];
        
        setTimeout(() => {
            renderMessages(data || []);
            container.style.display = 'block';
            loadingElement.style.display = 'none';
        }, 300);
        
    } catch (error) {
        console.error('加载留言失败:', error);
        Utils.showNotification('加载留言失败', 'error');
        
        container.innerHTML = '<div class="error-message">加载失败，请重试</div>';
        container.style.display = 'block';
        loadingElement.style.display = 'none';
    } finally {
        AppState.isLoading = false;
    }
}

// 渲染留言列表
function renderMessages(messages) {
    const container = document.getElementById('messages-list');
    if (!container) return;
    
    if (messages.length === 0) {
        container.innerHTML = `
            <div class="empty-messages">
                <i class="fas fa-comments"></i>
                <p>暂无留言，成为第一个留言的人吧！</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = messages.map(message => createMessageHTML(message)).join('');
    
    // 添加动画效果
    container.querySelectorAll('.message-item').forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        setTimeout(() => {
            item.style.transition = 'all 0.3s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// 创建留言HTML
function createMessageHTML(message) {
    const projectName = message.projects?.title || '';
    const website = message.website ? 
        `<a href="${message.website}" target="_blank" rel="noopener noreferrer">
            <i class="fas fa-external-link-alt"></i> ${message.website}
        </a>` : '';
    
    return `
        <div class="message-item">
            <div class="message-header">
                <div class="message-author">${escapeHtml(message.name)}</div>
                <div class="message-date">${Utils.formatDate(message.created_at)}</div>
            </div>
            <div class="message-email">
                <i class="fas fa-envelope"></i> ${escapeHtml(message.email)}
                ${website ? ` | ${website}` : ''}
            </div>
            ${projectName ? `
                <div class="message-project">
                    <i class="fas fa-project-diagram"></i> 关于项目：${escapeHtml(projectName)}
                </div>
            ` : ''}
            <div class="message-content">${escapeHtml(message.content)}</div>
        </div>
    `;
}

// 加载项目选项
async function loadProjectOptions() {
    const select = document.getElementById('project');
    if (!select) return;
    
    try {
        // 使用 window.supabase 确保能访问到全局变量
        const supabaseClient = window.supabase || supabase;
        
        if (!supabaseClient) {
            throw new Error('Supabase 客户端未初始化');
        }
        
        const { data, error } = await supabaseClient
            .from('projects')
            .select('id, title')
            .eq('status', 'completed')
            .order('title');
            
        if (error) throw error;
        
        const options = data ? data.map(project => 
            `<option value="${project.id}">${escapeHtml(project.title)}</option>`
        ).join('') : '';
        
        select.innerHTML = '<option value="">无</option>' + options;
        
    } catch (error) {
        console.error('加载项目选项失败:', error);
        // 不显示错误提示，因为这是可选功能
    }
}

// 初始化留言表单
function initMessageForm() {
    const form = document.getElementById('message-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (AppState.isLoading) return;
        
        const formData = new FormData(form);
        const messageData = {
            name: formData.get('name')?.trim(),
            email: formData.get('email')?.trim(),
            website: formData.get('website')?.trim(),
            project_id: formData.get('project') || null,
            content: formData.get('content')?.trim()
        };
        
        // 验证表单
        const validationError = validateMessage(messageData);
        if (validationError) {
            Utils.showNotification(validationError, 'error');
            return;
        }
        
        await submitMessage(messageData, form);
    });
}

// 验证留言数据
function validateMessage(data) {
    if (!data.name) return '请输入姓名';
    if (data.name.length < 2) return '姓名至少需要2个字符';
    if (data.name.length > 50) return '姓名不能超过50个字符';
    
    if (!data.email) return '请输入邮箱';
    if (!isValidEmail(data.email)) return '请输入有效的邮箱地址';
    
    if (!data.content) return '请输入留言内容';
    if (data.content.length < 10) return '留言内容至少需要10个字符';
    if (data.content.length > 1000) return '留言内容不能超过1000个字符';
    
    if (data.website && !isValidUrl(data.website)) {
        return '请输入有效的网站地址';
    }
    
    return null;
}

// 提交留言
async function submitMessage(messageData, form) {
    try {
        AppState.isLoading = true;
        
        // 添加提交时间
        messageData.created_at = new Date().toISOString();
        messageData.updated_at = new Date().toISOString();
        
        // 在实际应用中，留言需要审核，这里设置为false
        messageData.is_approved = false;
        
        // 使用 window.supabase 确保能访问到全局变量
        const supabaseClient = window.supabase || supabase;
        
        if (!supabaseClient) {
            throw new Error('Supabase 客户端未初始化');
        }
        
        const { data, error } = await supabaseClient
            .from('messages')
            .insert([messageData])
            .select();
            
        if (error) throw error;
        
        Utils.showNotification('留言提交成功！感谢您的反馈，留言将在审核后显示。', 'success');
        
        // 重置表单
        form.reset();
        
        // 模拟审核通过并重新加载留言（仅用于演示）
        setTimeout(async () => {
            // 在实际应用中，这应该由管理员审核
            if (data && data[0]) {
                await supabase
                    .from('messages')
                    .update({ is_approved: true })
                    .eq('id', data[0].id);
                
                // 重新加载留言列表
                loadMessages();
            }
        }, 2000);
        
    } catch (error) {
        console.error('提交留言失败:', error);
        Utils.showNotification('提交失败，请重试', 'error');
    } finally {
        AppState.isLoading = false;
    }
}

// 邮箱验证
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// URL验证
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

// HTML转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
}

// 字符计数功能
function initCharacterCounter() {
    const textarea = document.getElementById('content');
    if (!textarea) return;
    
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.innerHTML = `<span id="char-count">0</span> / 1000`;
    
    textarea.parentNode.insertBefore(counter, textarea.nextSibling);
    
    textarea.addEventListener('input', () => {
        const length = textarea.value.length;
        const countElement = document.getElementById('char-count');
        
        if (countElement) {
            countElement.textContent = length;
            
            // 根据字符数量改变颜色
            counter.className = 'char-counter';
            if (length > 900) {
                counter.classList.add('warning');
            }
            if (length > 1000) {
                counter.classList.add('error');
            }
        }
    });
}

// 实时验证功能
function initRealtimeValidation() {
    const form = document.getElementById('message-form');
    if (!form) return;
    
    const inputs = form.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
        // 失去焦点时验证
        input.addEventListener('blur', () => {
            validateField(input);
        });
        
        // 输入时清除错误提示
        input.addEventListener('input', () => {
            clearFieldError(input);
        });
    });
}

// 验证单个字段
function validateField(field) {
    const formData = new FormData(field.form);
    const messageData = {
        name: formData.get('name')?.trim(),
        email: formData.get('email')?.trim(),
        website: formData.get('website')?.trim(),
        content: formData.get('content')?.trim()
    };
    
    let error = null;
    
    switch(field.name) {
        case 'name':
            if (!messageData.name) error = '请输入姓名';
            else if (messageData.name.length < 2) error = '姓名至少需要2个字符';
            else if (messageData.name.length > 50) error = '姓名不能超过50个字符';
            break;
            
        case 'email':
            if (!messageData.email) error = '请输入邮箱';
            else if (!isValidEmail(messageData.email)) error = '请输入有效的邮箱地址';
            break;
            
        case 'website':
            if (messageData.website && !isValidUrl(messageData.website)) {
                error = '请输入有效的网站地址';
            }
            break;
            
        case 'content':
            if (!messageData.content) error = '请输入留言内容';
            else if (messageData.content.length < 10) error = '留言内容至少需要10个字符';
            else if (messageData.content.length > 1000) error = '留言内容不能超过1000个字符';
            break;
    }
    
    if (error) {
        showFieldError(field, error);
        return false;
    }
    
    return true;
}

// 显示字段错误
function showFieldError(field, message) {
    clearFieldError(field);
    
    field.classList.add('error');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    
    field.parentNode.insertBefore(errorElement, field.nextSibling);
}

// 清除字段错误
function clearFieldError(field) {
    field.classList.remove('error');
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
}

// 页面初始化
document.addEventListener('DOMContentLoaded', () => {
    // 等待页面切换到messages页面时初始化功能
    window.addEventListener('pageChanged', (e) => {
        if (e.detail.page === 'messages') {
            setTimeout(() => {
                initMessageForm();
                initCharacterCounter();
                initRealtimeValidation();
            }, 100);
        }
    });
});

// 添加样式
const messageStyles = document.createElement('style');
messageStyles.textContent = `
    .empty-messages {
        text-align: center;
        padding: 3rem;
        color: var(--text-muted);
    }
    
    .empty-messages i {
        font-size: 3rem;
        margin-bottom: 1rem;
        opacity: 0.5;
    }
    
    .message-project {
        font-size: 0.875rem;
        color: var(--primary-color);
        margin-bottom: 0.5rem;
    }
    
    .char-counter {
        text-align: right;
        font-size: 0.875rem;
        color: var(--text-muted);
        margin-top: 0.5rem;
    }
    
    .char-counter.warning {
        color: var(--accent-color);
    }
    
    .char-counter.error {
        color: var(--danger-color);
    }
    
    .field-error {
        color: var(--danger-color);
        font-size: 0.875rem;
        margin-top: 0.25rem;
    }
    
    input.error,
    textarea.error,
    select.error {
        border-color: var(--danger-color);
        box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
    
    .message-form button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    
    @media (max-width: 768px) {
        .messages-layout {
            grid-template-columns: 1fr;
            gap: 2rem;
        }
    }
`;
document.head.appendChild(messageStyles);