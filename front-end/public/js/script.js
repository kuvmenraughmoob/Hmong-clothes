// 图片数据列表
// 说明：原来这里是一些示例图片（与网站内容不完全匹配），
//      现在改为空数组，真正的数据将来自后端接口或用户上传。
const mockImages = [];

// 后端 API 基础地址（根据当前访问地址自动拼接 /api，避免写死端口，方便云服务器部署）
const API_BASE = `${window.location.origin.replace(/\/$/, '')}/api`;

// 登录后的 JWT Token（会同时保存在 localStorage 中）
let authToken = null;

// 全局变量
let currentCategory = 'country'; // country | branch | device
let currentFilter = 'all';
let currentView = 'grid';
let searchKeyword = '';
let likedImages = new Set();
let currentUser = null;
let displayedImages = [];
let page = 1;
const imagesPerPage = 6;
let toastTimeoutId = null; // 全局提示框定时器ID
let serverImages = [];     // 从后端加载的真实图片数据（当前页）
let serverTotal = 0;       // 后端返回的总记录数（用于控制“加载更多”按钮）
let serverPages = 0;       // 后端返回的总页数
let userUploadedImages = []; // 当前登录用户在后端的所有作品（从 /clothes 接口加载）
let myCurrentTab = 'works'; // works | likes | rejected
let avatarCropper = null;   // 头像裁剪实例
let currentDetailImage = null; // 当前大图详情展示的图片
let detailDeletable = false;   // 当前详情是否为可删除模式
let currentSort = 'time_desc'; // time_desc | time_asc | likes_desc | likes_asc
// 构造后端图片的完整访问URL（将 /static/uploads/xxx 拼成带端口的绝对地址，包含 /api 上下文）
function buildImageUrl(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    const normalized = path.startsWith('/') ? path : `/${path}`;
    const apiOrigin = `${window.location.origin.replace(/\/$/, '')}/api`;
    return `${apiOrigin}${normalized}`;
}


// “精选图片”右侧筛选配置
const filterConfig = {
    country: [
        { value: 'all', label: '全部' },
        // 与上传表单中的“国家”下拉框取值保持一致
        { value: 'Suav', label: '中国' },
        { value: 'Nplog', label: '老挝' },
        { value: 'Nyab Laj', label: '越南' },
        { value: 'Thai', label: '泰国' },
        { value: 'Mes Kas', label: '美国' },
        { value: 'other', label: '其它' }
    ],
    branch: [
        { value: 'all', label: '全部' },
        // 与上传表单中的“支系”下拉框取值保持一致
        { value: 'Hmoob Dawb', label: '白苗' },
        { value: 'Hmoob Ntsuab', label: '青苗' },
        { value: 'Hmoob Dub', label: '黑苗' },
        { value: 'Hmoob Xauv', label: '小花苗' },
        { value: 'wooden comb', label: '木梳苗' },
        { value: 'other', label: '其它' }
    ],
    device: [
        { value: 'all', label: '全部' },
        { value: 'pc', label: 'PC端' },
        { value: 'mobile', label: '手机端' }
    ]
};

// DOM 元素引用
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const imageModal = document.getElementById('imageModal');
const uploadModal = document.getElementById('uploadModal');
const changePasswordModal = document.getElementById('changePasswordModal');
const changeAvatarModal = document.getElementById('changeAvatarModal');
const closeButtons = document.querySelectorAll('.close');
const galleryGrid = document.getElementById('galleryGrid');
const filterTabsContainer = document.querySelector('.filter-tabs');
let filterTabs = [];
const viewBtns = document.querySelectorAll('.view-btn');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const switchToRegister = document.getElementById('switchToRegister');
const switchToLogin = document.getElementById('switchToLogin');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const uploadForm = document.getElementById('uploadForm');
const changePasswordForm = document.getElementById('changePasswordForm');
const avatarForm = document.getElementById('avatarForm');
const likeBtn = document.getElementById('likeBtn');
const downloadBtn = document.getElementById('downloadBtn');
const searchInput = document.querySelector('.search-input');
const searchBtn = document.querySelector('.search-btn');
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const navMenu = document.querySelector('.nav-menu');
const navActions = document.querySelector('.nav-actions');
const categoryCards = document.querySelectorAll('.category-card');
const adminModal = document.getElementById('adminModal');
const adminClothesList = document.getElementById('adminClothesList');
const pageInfo = document.getElementById('pageInfo');
const navLoginBtn = document.getElementById('navLoginBtn');
const navRegisterBtn = document.getElementById('navRegisterBtn');
const totalImagesStat = document.getElementById('totalImagesStat');
const homeSection = document.getElementById('home');
const galleryControlsSection = document.querySelector('.gallery-controls-section');
const gallerySection = document.getElementById('gallery');
const footerEl = document.querySelector('.footer');
const myCenterSection = document.getElementById('myCenter');
const myGalleryGrid = document.getElementById('myGalleryGrid');
const myTabWorks = document.getElementById('myTabWorks');
const myTabLikes = document.getElementById('myTabLikes');
const myTabRejected = document.getElementById('myTabRejected');
const myWorksCount = document.getElementById('myWorksCount');
const myLikesCount = document.getElementById('myLikesCount');
const myRejectedCount = document.getElementById('myRejectedCount');
const sortSelect = document.getElementById('sortSelect');
const prevPageBtn = document.getElementById('prevPageBtn');

// 初始化函数
function init() {
    // 绑定事件监听
    bindEventListeners();

    // 初始化“精选图片”右侧筛选 tabs（默认按国家）
    renderFilterTabs();

    // 高亮导航栏中的当前分类（默认国家）
    highlightNavCategory(currentCategory);

    // 首次加载图片列表（从后端分页获取）
    loadImages(true);
    
    // 检查登录状态
    checkLoginStatus();
    
    // 设置响应式导航
    setupResponsiveNav();
}

// 绑定事件监听
function bindEventListeners() {
    // 模态框控制（导航栏右上角）
    if (loginBtn) {
        loginBtn.addEventListener('click', () => openModal(loginModal));
    }
    // 页面顶部已移除“注册”按钮，这里做空值判断以兼容旧结构
    if (registerBtn) {
        registerBtn.addEventListener('click', () => openModal(registerModal));
    }
    
    // 关闭按钮
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => closeAllModals());
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
    
    // 切换登录/注册
    switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal(loginModal);
        openModal(registerModal);
    });
    
    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal(registerModal);
        openModal(loginModal);
    });
    
    // 表单提交
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    uploadForm.addEventListener('submit', handleUpload);
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }
    if (avatarForm) {
        avatarForm.addEventListener('submit', handleChangeAvatar);
    }
    
    // 视图切换
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => setView(btn.dataset.view));
    });

    // 排序切换
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            currentSort = sortSelect.value;
            renderImages();
        });
    }

    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', goToPrevPage);
    }
    
    // 加载更多
    loadMoreBtn.addEventListener('click', loadMoreImages);

    // 搜索
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', applySearch);
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                applySearch();
            }
        });
    }

    // 分类卡片（按国家 / 按支系 / 按设备）
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.dataset.category;
            setCategory(category);
        });
    });

    // 顶部导航中的分类按钮（国家 / 支系 / 设备）
    const navCategoryButtons = document.querySelectorAll('[data-nav-category]');
    navCategoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // 切回首页布局
            showHomeLayout();

            const category = btn.dataset.navCategory;
            setCategory(category);
            const gallerySectionEl = document.querySelector('#gallery');
            if (gallerySectionEl) {
                gallerySectionEl.scrollIntoView({ behavior: 'smooth' });
            }

            // 移动端点击后自动收起侧边菜单
            if (window.innerWidth < 768) {
                navMenu.style.display = 'none';
            }
        });
    });

    // “我的图片”模块 Tabs
    if (myTabWorks && myTabLikes && myTabRejected) {
        myTabWorks.addEventListener('click', () => setMyTab('works'));
        myTabLikes.addEventListener('click', () => setMyTab('likes'));
        myTabRejected.addEventListener('click', () => setMyTab('rejected'));
    }

    // 顶部侧边菜单中的登录/注册按钮（移动端）
    if (navLoginBtn) {
        navLoginBtn.addEventListener('click', () => {
            openModal(loginModal);
            if (window.innerWidth < 768) {
                navMenu.style.display = 'none';
            }
        });
    }
    if (navRegisterBtn) {
        navRegisterBtn.addEventListener('click', () => {
            openModal(registerModal);
            if (window.innerWidth < 768) {
                navMenu.style.display = 'none';
            }
        });
    }

    // 模态框内操作
    likeBtn.addEventListener('click', handleLike);
    downloadBtn.addEventListener('click', handleDownload);
    
    // 移动端菜单
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);

    // 注册/修改密码表单的小眼睛切换
    setupPasswordToggle();

    // 头像裁剪初始化
    setupAvatarCropper();
}

// 注册 & 修改密码的小眼睛切换
function setupPasswordToggle() {
    const passwordGroups = document.querySelectorAll('.password-group');
    passwordGroups.forEach(group => {
        const input = group.querySelector('input[type="password"], input[type="text"]');
        const toggleBtn = group.querySelector('.password-toggle');
        if (!input || !toggleBtn) return;
        toggleBtn.addEventListener('click', () => {
            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            const icon = toggleBtn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            }
        });
    });
}

// 头像裁剪相关初始化
function setupAvatarCropper() {
    const avatarFileInput = document.getElementById('avatarFile');
    if (!avatarFileInput || !avatarCropImage || !window.Cropper) {
        return;
    }

    avatarFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const url = URL.createObjectURL(file);
        avatarCropImage.onload = () => {
            if (avatarCropper) {
                avatarCropper.destroy();
            }
            avatarCropper = new Cropper(avatarCropImage, {
                aspectRatio: 1,
                viewMode: 1,
                dragMode: 'move',
                background: false,
                autoCropArea: 1,
                movable: true,
                zoomable: true,
                scalable: false,
                rotatable: false,
            });
        };
        avatarCropImage.src = url;
    });
}

// 设置当前分类（国家 / 支系 / 设备）
function setCategory(category) {
    if (currentCategory === category) return;

    currentCategory = category;
    currentFilter = 'all';
    page = 1;

    // 切换分类时，取消“我的”高亮
    setMyCenterNavActive(false);

    // 高亮导航栏对应的分类
    highlightNavCategory(category);

    // 高亮当前分类卡片
    categoryCards.forEach(card => card.classList.remove('active'));
    const activeCard = document.querySelector(`.category-card[data-category="${category}"]`);
    if (activeCard) {
        activeCard.classList.add('active');
    }

    // 重新生成“精选图片”右侧筛选 tabs
    renderFilterTabs();

    // 重新加载图片（从第1页开始）
    loadImages(true);
}

// 高亮导航栏中的分类按钮
function highlightNavCategory(category) {
    const navLinks = document.querySelectorAll('.nav-link[data-nav-category]');
    navLinks.forEach(link => {
        if (link.dataset.navCategory === category) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// 取消导航分类高亮
function clearNavCategoryHighlight() {
    const navLinks = document.querySelectorAll('.nav-link[data-nav-category]');
    navLinks.forEach(link => link.classList.remove('active'));
}

// 设置“我的”按钮高亮状态
function setMyCenterNavActive(isActive) {
    const myBtn = document.getElementById('myCenterTopBtn');
    if (myBtn) {
        myBtn.classList.toggle('active', !!isActive);
    }
}

// 根据当前分类渲染“精选图片”右侧筛选 tabs
function renderFilterTabs() {
    if (!filterTabsContainer) return;

    const config = filterConfig[currentCategory] || filterConfig.country;
    filterTabsContainer.innerHTML = config
        .map(opt => `
            <button class="filter-tab ${opt.value === currentFilter ? 'active' : ''}" data-filter="${opt.value}">
                ${opt.label}
            </button>
        `)
        .join('');

    // 重新获取并绑定 tabs 事件
    filterTabs = Array.from(filterTabsContainer.querySelectorAll('.filter-tab'));
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => setFilter(tab.dataset.filter));
    });
}

// 从后端加载公开的服饰图片（已审核通过，带条件分页）
async function fetchImagesFromServer(pageToLoad = 1) {
    try {
        const params = new URLSearchParams();
        params.append('page', pageToLoad);
        params.append('size', imagesPerPage);

        // 当前筛选：country / branch 分别映射到后端的 category / region
        if (currentFilter !== 'all') {
            if (currentCategory === 'country') {
                params.append('category', currentFilter);
            } else if (currentCategory === 'branch') {
                params.append('region', currentFilter);
            }
        }

        if (searchKeyword) {
            params.append('keyword', searchKeyword.trim());
        }

        const resp = await fetch(`${API_BASE}/clothes/public?${params.toString()}`);
        const res = await resp.json();

        if (res.code !== 200) {
            console.warn('load clothes from server failed:', res.msg);
            return null;
        }

        const data = res.data || {};
        const list = Array.isArray(data.list) ? data.list : [];
        const total = typeof data.total === 'number' ? data.total : list.length;
        const pages = typeof data.pages === 'number' ? data.pages : 1;

        serverImages = list.map(item => {
            const dateStr = item.createTime ? item.createTime.split('T')[0] : '';
            const title = item.name || '未命名服饰';
            const author = item.uploader || '系统收录';
            const desc = item.description || item.region || '';
            const country = item.category || 'other';
            const branch = item.region || '';
            const imageUrl = buildImageUrl(item.imageUrl);
            const device = item.device || 'pc';
            const createdAt = item.createTime ? new Date(item.createTime).getTime() : 0;
            const likes = typeof item.likes === 'number' ? item.likes : 0;

            return {
                id: item.id,
                url: imageUrl,
                title,
                description: desc,
                author,
                date: dateStr,
                likes,
                country,
                branch,
                device,
                createdAt,
                tags: [country, branch].filter(Boolean)
            };
        });

        return {
            items: serverImages,
            total,
            pages
        };
    } catch (error) {
        console.error('fetchImagesFromServer error', error);
        // 出错时保持 serverImages 为空，自动退回到本地 mock（目前已清空）
        return null;
    }
}

// 打开模态框
function openModal(modal) {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // 防止背景滚动
}

// 关闭模态框
function closeModal(modal) {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// 关闭所有模态框
function closeAllModals() {
    [loginModal, registerModal, imageModal, uploadModal, adminModal, changePasswordModal, changeAvatarModal].forEach(modal => {
        if (modal) {
            closeModal(modal);
        }
    });
}

// 设置筛选条件
function setFilter(filter) {
    currentFilter = filter;
    page = 1;
    
    // 更新UI
    filterTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.filter === filter) {
            tab.classList.add('active');
        }
    });
    
    // 重新加载图片（从第1页开始）
    loadImages(true);
}

// 设置视图模式
function setView(view) {
    currentView = view;
    
    // 更新UI
    viewBtns.forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`.view-btn[data-view="${view}"]`).classList.add('active');
    
    // 更新图片网格类
    galleryGrid.className = view === 'grid' ? 'gallery-grid' : 'gallery-grid gallery-list';
    
    // 重新渲染图片
    renderImages();
}

// 根据当前分类、筛选值和关键字获取图片
function getFilteredImages() {
    const source = serverImages.length ? serverImages : mockImages;
    let filteredImages = [...source];

    // 按分类筛选
    if (currentFilter !== 'all') {
        if (currentCategory === 'country') {
            filteredImages = filteredImages.filter(img => img.country === currentFilter);
        } else if (currentCategory === 'branch') {
            filteredImages = filteredImages.filter(img => img.branch === currentFilter);
        } else if (currentCategory === 'device') {
            filteredImages = filteredImages.filter(img => img.device === currentFilter);
        }
    }

    // 按关键字搜索（标题 / 描述 / 标签）
    if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        filteredImages = filteredImages.filter(img => {
            const title = (img.title || '').toLowerCase();
            const desc = (img.description || '').toLowerCase();
            const tags = Array.isArray(img.tags) ? img.tags : [];
            const inTitle = title.includes(keyword);
            const inDesc = desc.includes(keyword);
            const inTags = tags.some(tag => String(tag).toLowerCase().includes(keyword));
            return inTitle || inDesc || inTags;
        });
    }

    return filteredImages;
}

// 加载图片（从后端分页获取）
async function loadImages(reset = false) {
    if (reset) {
        page = 1;
        displayedImages = [];
    }

    const result = await fetchImagesFromServer(page);
    if (!result) return;

    const currentPageImages = result.items;
    serverTotal = result.total;
    serverPages = result.pages;

    displayedImages = reset
        ? currentPageImages
        : [...displayedImages, ...currentPageImages];

    // 渲染图片
    renderImages();

    // 更新加载更多按钮状态（根据后端总数）
    updateLoadMoreButton(serverTotal);

    // 更新页码信息
    if (pageInfo && serverPages > 0) {
        pageInfo.textContent = `第 ${page} / ${serverPages} 页，共 ${serverTotal} 张图片`;
    }

    // 更新首页横幅中的“精美图片”统计数字
    if (totalImagesStat && serverTotal > 0) {
        totalImagesStat.textContent = `${serverTotal.toLocaleString('zh-CN')}+`;
    }
}

// 加载更多图片（下一页）
async function loadMoreImages() {
    page++;
    await loadImages(false);
}

// 返回上一页图片
function goToPrevPage() {
    if (page <= 1) return;
    page = Math.max(1, page - 1);

    // 保留前 page 页的数据（每页 imagesPerPage 条）
    const keepCount = page * imagesPerPage;
    displayedImages = displayedImages.slice(0, keepCount);

    // 重新渲染当前页
    renderImages();

    // 更新按钮和页码显示
    updateLoadMoreButton(serverTotal);
    if (pageInfo && serverPages > 0) {
        pageInfo.textContent = `第 ${page} / ${serverPages} 页，共 ${serverTotal} 张图片`;
    }
}

// 应用搜索
function applySearch() {
    searchKeyword = searchInput ? searchInput.value.trim() : '';
    loadImages(true);
}

// 更新加载更多按钮状态
function updateLoadMoreButton(totalImages) {
    if (prevPageBtn) {
        prevPageBtn.disabled = page <= 1;
    }

    if (displayedImages.length >= totalImages) {
        loadMoreBtn.disabled = true;
        loadMoreBtn.textContent = '没有更多图片了';
    } else {
        loadMoreBtn.disabled = false;
        loadMoreBtn.textContent = '加载更多';
    }
}

// 渲染图片
function renderImages() {
    galleryGrid.innerHTML = '';
    
    // 先根据当前分类 / 筛选 / 搜索获取子集，再按照排序规则排序
    const filtered = getFilteredImages();
    const sorted = sortImages(filtered);
    sorted.forEach(image => {
        const imageCard = createImageCard(image);
        galleryGrid.appendChild(imageCard);
    });
}

// 根据当前排序规则对图片排序
function sortImages(images) {
    const list = Array.isArray(images) ? [...images] : [];
    if (currentSort === 'time_desc') {
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } else if (currentSort === 'time_asc') {
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    } else if (currentSort === 'likes_desc') {
        list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else if (currentSort === 'likes_asc') {
        list.sort((a, b) => (a.likes || 0) - (b.likes || 0));
    }
    return list;
}

// 创建图片卡片
function createImageCard(image, options = {}) {
    const { deletable = false } = options;
    const card = document.createElement('div');
    card.className = currentView === 'grid' ? 'gallery-item' : 'gallery-item gallery-item-list';
    
    card.innerHTML = `
        <div class="image-wrapper">
            <img src="${image.url}" alt="${image.title}">
            <div class="image-overlay">
                <button class="overlay-btn view-btn" data-id="${image.id}">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="overlay-btn like-btn ${likedImages.has(image.id) ? 'liked' : ''}" data-id="${image.id}">
                    <i class="fas ${likedImages.has(image.id) ? 'fa-heart' : 'far fa-heart'}"></i>
                    <span>${image.likes}</span>
                </button>
            </div>
        </div>
        <div class="image-info">
            <h3>${image.title}</h3>
        </div>
    `;
    
    // 绑定卡片事件
    const viewBtnEl = card.querySelector('.view-btn');
    if (viewBtnEl) {
        viewBtnEl.addEventListener('click', () => showImageDetails(image, { deletable }));
    }

    const likeBtnEl = card.querySelector('.like-btn');
    if (likeBtnEl) {
        likeBtnEl.addEventListener('click', (e) => handleQuickLike(e, image));
    }
    
    return card;
}

// 显示图片详情
function showImageDetails(image, options = {}) {
    const { deletable = false } = options;
    currentDetailImage = image;
    detailDeletable = deletable;
    const modalImage = document.getElementById('modalImage');
    const imageTitle = document.getElementById('imageTitle');
    const imageDescription = document.getElementById('imageDescription');
    const imageAuthor = document.getElementById('imageAuthor');
    const imageDate = document.getElementById('imageDate');
    const imageTags = document.getElementById('imageTags');
    const reviewContainer = document.getElementById('imageReviewReasonContainer');
    const reviewReasonEl = document.getElementById('imageReviewReason');

    // 自动恢复禁用"下载"
    const downloadBtn = document.getElementById('downloadBtn');
    const observer = new MutationObserver(() => {
        if (!downloadBtn.disabled) {
            downloadBtn.disabled = true; // 强制恢复禁用
        }
    });
    // 监听按钮的属性变化
    observer.observe(downloadBtn, { attributes: true });
    
    // 设置模态框内容
    modalImage.src = image.url;
    modalImage.alt = image.title;
    imageTitle.textContent = image.title;
    imageDescription.textContent = image.description;
    imageAuthor.textContent = image.author;
    imageDate.textContent = image.date;
    imageTags.textContent = image.tags.join(', ');

    // 如果是被驳回的作品，则在详情右侧显示驳回原因
    if (reviewContainer && reviewReasonEl) {
        if (image.status === 'REJECTED' && image.reviewReason) {
            reviewReasonEl.textContent = image.reviewReason;
            reviewContainer.style.display = 'block';
        } else {
            reviewReasonEl.textContent = '';
            reviewContainer.style.display = 'none';
        }
    }
    
    // 设置当前图片ID到按钮上
    likeBtn.dataset.id = image.id;
    downloadBtn.dataset.url = image.url;
    
    if (detailDeletable) {
        // 详情页改为“删除”按钮
        likeBtn.classList.remove('liked');
        likeBtn.innerHTML = '<i class="fas fa-trash-alt"></i> 删除';
    } else {
        // 更新点赞按钮状态
        updateLikeButton(image.id);
    }
    
    // 打开模态框
    openModal(imageModal);
}

// 更新点赞按钮状态
function updateLikeButton(imageId) {
    if (likedImages.has(imageId)) {
        likeBtn.classList.add('liked');
        likeBtn.innerHTML = '<i class="fas fa-heart"></i> 已点赞';
    } else {
        likeBtn.classList.remove('liked');
        likeBtn.innerHTML = '<i class="far fa-heart"></i> 点赞';
    }
}

// 处理详情中的主按钮：点赞 或 删除
function handleLike() {
    const imageId = parseInt(likeBtn.dataset.id);

    // 在“我的 / 未通过”详情模式下，按钮表示删除
    if (detailDeletable) {
        if (!currentDetailImage) return;
        // 复用删除逻辑（不需要事件对象）
        handleDetailDelete(currentDetailImage);
        return;
    }

    // 普通模式：点赞
    toggleLike(imageId);
}

// 处理快速点赞（卡片上的心形按钮）
async function handleQuickLike(event, image) {
    event.stopPropagation();

    const likeBtnEl = event.currentTarget;
    const likeCountSpan = likeBtnEl.querySelector('span');

    const wasLiked = likedImages.has(image.id);

    // 本地切换点赞状态（更新集合、详情按钮 UI、本地存储等）
    toggleLike(image.id);
    const likedNow = likedImages.has(image.id);

    // 更新卡片上的样式和图标
    likeBtnEl.classList.toggle('liked', likedNow);
    const icon = likeBtnEl.querySelector('i');
    if (icon) {
        if (likedNow) {
            icon.classList.remove('far');
            icon.classList.add('fas', 'fa-heart');
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far', 'fa-heart');
        }
    }

    // 乐观更新前端计数
    let optimisticLikes = (typeof image.likes === 'number' ? image.likes : 0) + (likedNow ? 1 : -1);
    if (optimisticLikes < 0) optimisticLikes = 0;
    image.likes = optimisticLikes;
    if (likeCountSpan) {
        likeCountSpan.textContent = optimisticLikes;
    }

    // 同步到后端，使用后端返回的最新点赞数为准
    try {
        const serverLikes = await syncLikeWithServer(image.id, likedNow);
        if (typeof serverLikes === 'number') {
            image.likes = serverLikes;
            if (likeCountSpan) {
                likeCountSpan.textContent = serverLikes;
            }
            updateImageLikesLocally(image.id, serverLikes);
        }
    } catch (error) {
        console.error('sync like failed', error);
    }
}

// 处理快速删除（仅“我的 / 未通过”模块）
async function handleQuickDelete(event, image) {
    event.stopPropagation();

    if (!currentUser || !authToken) {
        showToast('请先登录');
        openModal(loginModal);
        return;
    }

    const ok = confirm('确定要删除这张图片吗？删除后将无法恢复。');
    if (!ok) return;

    try {
        const resp = await fetch(`${API_BASE}/clothes/${image.id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        const res = await resp.json();
        if (res.code !== 200) {
            showToast(res.msg || '删除失败');
            return;
        }

        // 本地移除
        userUploadedImages = userUploadedImages.filter(img => img.id !== image.id);
        displayedImages = displayedImages.filter(img => img.id !== image.id);
        likedImages.delete(image.id);

        updateMyCounts();
        renderMyImages();
        // 刷新首页公开列表，让被删图片不再出现
        loadImages(true);

        showToast('删除成功');
    } catch (error) {
        console.error('delete image error', error);
        showToast('删除失败，服务器异常');
    }
}

// 详情页删除逻辑（无事件对象）
async function handleDetailDelete(image) {
    if (!currentUser || !authToken) {
        showToast('请先登录');
        openModal(loginModal);
        return;
    }

    const ok = confirm('确定要删除这张图片吗？删除后将无法恢复。');
    if (!ok) return;

    try {
        const resp = await fetch(`${API_BASE}/clothes/${image.id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        const res = await resp.json();
        if (res.code !== 200) {
            showToast(res.msg || '删除失败');
            return;
        }

        userUploadedImages = userUploadedImages.filter(img => img.id !== image.id);
        displayedImages = displayedImages.filter(img => img.id !== image.id);
        likedImages.delete(image.id);

        updateMyCounts();
        renderMyImages();
        loadImages(true);

        closeModal(imageModal);
        showToast('删除成功');
    } catch (error) {
        console.error('delete image error', error);
        showToast('删除失败，服务器异常');
    }
}

// 切换点赞状态
function toggleLike(imageId) {
    if (likedImages.has(imageId)) {
        likedImages.delete(imageId);
    } else {
        likedImages.add(imageId);
    }

    // 更新详情模态框中的按钮状态
    updateLikeButton(imageId);

    // 保存到本地存储
    localStorage.setItem('likedImages', JSON.stringify([...likedImages]));
    updateMyCounts();
}

// 调用后端接口，同步点赞数量（likedNow=true 表示当前是已点赞状态）
async function syncLikeWithServer(imageId, likedNow) {
    const action = likedNow ? 'like' : 'unlike';
    try {
        const resp = await fetch(`${API_BASE}/clothes/${imageId}/${action}`, {
            method: 'POST'
        });
        const res = await resp.json();
        if (res.code !== 200) {
            console.warn('update like failed:', res.msg);
            return null;
        }
        return typeof res.data === 'number' ? res.data : null;
    } catch (error) {
        console.error('syncLikeWithServer error', error);
        return null;
    }
}

// 在当前前端缓存中更新指定图片的点赞数
function updateImageLikesLocally(imageId, likes) {
    displayedImages.forEach(img => {
        if (img.id === imageId) {
            img.likes = likes;
        }
    });
    userUploadedImages.forEach(img => {
        if (img.id === imageId) {
            img.likes = likes;
        }
    });
}

// 处理下载
function handleDownload() {
    const url = downloadBtn.dataset.url;
    const a = document.createElement('a');
    a.href = url;
    a.download = `hmong-costume-${Date.now()}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    // 显示下载提示
    alert('图片下载成功！');
}

// 处理登录（调用后端登录接口，获取JWT Token）
async function handleLogin(e) {
    e.preventDefault();
    const username = e.target.querySelector('input[type="text"]').value.trim(); // 使用文本输入框作为用户名
    const password = e.target.querySelector('input[type="password"]').value;

    if (!username || !password) {
        showToast('请输入账号和密码');
        return;
    }

    try {
        const resp = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        const res = await resp.json();

        if (res.code !== 200) {
            showToast(res.msg || '登录失败，请检查账号或密码');
            return;
        }

        authToken = res.data.token;
        currentUser = {
            username: res.data.username,
            role: res.data.role,
            avatarUrl: res.data.avatarUrl || ''
        };

        // 保存登录状态
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));

        // 更新UI并从后端加载“我的作品”数据
        updateUserUI();
        loadUserImages();
        closeModal(loginModal);
        showToast('登录成功！');
    } catch (error) {
        console.error('login error', error);
        showToast('登录失败，服务器异常');
    }
}

// 处理注册（调用后端注册接口）
async function handleRegister(e) {
    e.preventDefault();
    const username = e.target.querySelector('input[type="text"]').value.trim();
    const passwordInputs = e.target.querySelectorAll('input[type="password"]');
    const password = passwordInputs[0].value;
    const confirmPassword = passwordInputs[1].value;

    if (!username || !password) {
        showToast('请输入用户名和密码');
        return;
    }
    if (password !== confirmPassword) {
        showToast('两次输入的密码不一致');
        return;
    }

    try {
        const resp = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        const res = await resp.json();

        if (res.code !== 200) {
            showToast(res.msg || '注册失败');
            return;
        }

        showToast('注册成功，请使用账号登录');
        closeModal(registerModal);
        openModal(loginModal);
    } catch (error) {
        console.error('register error', error);
        showToast('注册失败，服务器异常');
    }
}

// 处理图片上传：调用后端图片上传 + 服饰信息新增接口
async function handleUpload(e) {
    e.preventDefault();

    // 检查是否登录
    if (!currentUser || !authToken) {
        showToast('请先登录！');
        openModal(loginModal);
        return;
    }

    const imageFile = document.getElementById('imageFile').files[0];
    let title = e.target.querySelector('input[type="text"]').value.trim();
    let description = e.target.querySelector('textarea').value.trim();
    const selects = e.target.querySelectorAll('select');
    const country = selects[0].value;
    const branch = selects[1].value;
    const device = selects[2].value; // 当前版本仅作为标签使用

    // 限制标题和描述长度（与前端 maxlength、后端校验保持一致）
    if (title.length > 20) {
        title = title.slice(0, 20);
    }
    if (description.length > 100) {
        description = description.slice(0, 100);
    }

    if (!imageFile || !title || !description || !country || !branch || !device) {
        showToast('请完整填写上传信息（标题和描述不能为空）');
        return;
    }

    // 前端校验图片格式，保持与后端配置一致（仅支持 png/jpg/jpeg/webp）
    const allowedExts = ['png', 'jpg', 'jpeg', 'webp'];
    const fileName = imageFile.name || '';
    const ext = fileName.split('.').pop().toLowerCase();
    if (!allowedExts.includes(ext)) {
        showToast('当前图片格式不支持，仅支持：png / jpg / jpeg / webp');
        return;
    }

    try {
        // 1. 先上传图片文件，获取图片访问地址
        const formData = new FormData();
        formData.append('file', imageFile);

        const uploadResp = await fetch(`${API_BASE}/upload/image`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`
            },
            body: formData
        });
        let uploadRes;
        try {
            uploadRes = await uploadResp.json();
        } catch (err) {
            console.error('upload image parse error', err);
            const text = await uploadResp.text();
            console.error('upload image raw response:', text);
            showToast(`图片上传失败，状态码：${uploadResp.status}`);
            return;
        }

        if (uploadRes.code !== 200) {
            showToast(uploadRes.msg || '图片上传失败');
            return;
        }

        const imageUrl = uploadRes.data.imageUrl;
        const fullImageUrl = buildImageUrl(imageUrl);

        // 2. 再保存服饰信息（会自动进入“待审核”状态）
        const addResp = await fetch(`${API_BASE}/clothes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                name: title,
                category: country, // 简化：使用国家作为分类
                region: branch,    // 简化：使用支系/地区
                description,
                imageUrl,
                device
            })
        });
        let addRes;
        try {
            addRes = await addResp.json();
        } catch (err) {
            console.error('add clothes parse error', err);
            const text = await addResp.text();
            console.error('add clothes raw response:', text);
            showToast(`保存服饰信息失败，状态码：${addResp.status}`);
            return;
        }

        if (addRes.code !== 200) {
            showToast(addRes.msg || '保存服饰信息失败');
            return;
        }

        // 在前端记录一份“作品”数据，供“我的-作品/未通过”统计使用
        const vo = addRes.data || {};
        const createdAt = vo.createTime ? new Date(vo.createTime).getTime() : Date.now();
        const dateStr = vo.createTime ? vo.createTime.split('T')[0] : new Date(createdAt).toISOString().split('T')[0];
        const author = getCurrentDisplayName() || '我';
        const newImage = {
            id: vo.id || Date.now(),
            url: fullImageUrl,
            title,
            description,
            author,
            date: dateStr,
            likes: 0,
            country,
            branch,
            device,
            tags: [country, branch, device].filter(Boolean),
            isLocal: false,
            createdAt,
            status: vo.status || 'PENDING',
            reviewReason: vo.reviewReason || ''
        };
        userUploadedImages.push(newImage);
        updateMyCounts();

        // 表单和状态处理
        uploadForm.reset();
        closeModal(uploadModal);

        // 重新从后端加载一次列表（新上传是待审核状态，一般不出现在公开列表中）
        await fetchImagesFromServer(page);
        await loadImages(true);

        showToast('图片上传成功，等待管理员审核');
    } catch (error) {
        console.error('upload error', error);
        showToast('上传失败，服务器异常');
    }
}

// 修改密码
async function handleChangePassword(e) {
    e.preventDefault();
    if (!currentUser || !authToken) {
        showToast('请先登录');
        openModal(loginModal);
        return;
    }

    const inputs = changePasswordForm.querySelectorAll('input[type="password"]');
    const oldPassword = inputs[0].value;
    const newPassword = inputs[1].value;
    const confirmPassword = inputs[2].value;

    if (!oldPassword || !newPassword) {
        showToast('请输入完整的密码信息');
        return;
    }
    if (newPassword.trim().length < 6) {
        showToast('新密码长度不能少于6位');
        return;
    }
    if (newPassword !== confirmPassword) {
        showToast('两次输入的新密码不一致');
        return;
    }

    try {
        const resp = await fetch(`${API_BASE}/auth/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ oldPassword, newPassword })
        });
        const res = await resp.json();
        if (res.code !== 200) {
            showToast(res.msg || '修改密码失败');
            return;
        }
        showToast('密码修改成功');
        changePasswordForm.reset();
        closeModal(changePasswordModal);
    } catch (error) {
        console.error('change password error', error);
        showToast('修改密码失败，服务器异常');
    }
}

// 修改头像
async function handleChangeAvatar(e) {
    e.preventDefault();
    if (!currentUser || !authToken) {
        showToast('请先登录');
        openModal(loginModal);
        return;
    }

    const fileInput = document.getElementById('avatarFile');
    const avatarFile = fileInput.files[0];
    if (!avatarFile) {
        showToast('请选择头像图片');
        return;
    }
    if (!avatarCropper) {
        showToast('头像裁剪尚未就绪，请重新选择图片');
        return;
    }

    try {
        // 1. 通过裁剪结果生成头像图片 Blob
        const canvas = avatarCropper.getCroppedCanvas({
            width: 400,
            height: 400
        });
        if (!canvas) {
            showToast('生成头像失败，请重试');
            return;
        }

        const blob = await new Promise((resolve, reject) => {
            canvas.toBlob((b) => {
                if (b) resolve(b);
                else reject(new Error('toBlob failed'));
            }, 'image/png');
        });

        // 2. 上传裁剪后的头像文件
        const formData = new FormData();
        formData.append('file', blob, 'avatar.png');

        const uploadResp = await fetch(`${API_BASE}/upload/image`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`
            },
            body: formData
        });
        const uploadRes = await uploadResp.json();

        if (uploadRes.code !== 200) {
            showToast(uploadRes.msg || '头像上传失败');
            return;
        }

        const avatarPath = uploadRes.data.imageUrl;

        // 3. 更新用户头像信息
        const resp = await fetch(`${API_BASE}/auth/update-avatar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ avatarUrl: avatarPath })
        });
        const res = await resp.json();
        if (res.code !== 200) {
            showToast(res.msg || '保存头像失败');
            return;
        }

        // 更新前端当前用户头像
        currentUser.avatarUrl = avatarPath;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateUserUI();

        showToast('头像修改成功');
        avatarForm.reset();
        closeModal(changeAvatarModal);
    } catch (error) {
        console.error('change avatar error', error);
        showToast('头像修改失败，服务器异常');
    }
}

// 简单的全局提示气泡（自动消失，用于替代部分alert）
function showToast(message, duration = 2000) {
    let toast = document.getElementById('globalToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'globalToast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }

    toast.textContent = message;

    // 先清除上一次的隐藏定时器
    if (toastTimeoutId) {
        clearTimeout(toastTimeoutId);
    }

    // 显示提示
    toast.classList.add('toast-show');

    // 一段时间后自动隐藏
    toastTimeoutId = setTimeout(() => {
        toast.classList.remove('toast-show');
    }, duration);
}

// 检查登录状态
function checkLoginStatus() {
    const savedUser = localStorage.getItem('currentUser');
    const savedLikes = localStorage.getItem('likedImages');
    
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUserUI();
    }
    
    if (savedLikes) {
        likedImages = new Set(JSON.parse(savedLikes));
    }
}

// 更新用户UI
function updateUserUI() {
    if (currentUser) {
        // 替换登录按钮
        navActions.innerHTML = `
            <span class="user-greeting">欢迎，${currentUser.name}</span>
            ${isAdmin() ? '<button class="btn btn-outline admin-btn" id="adminBtn">审核管理<span id="adminPendingBadge" class="admin-pending-badge"></span></button>' : ''}
            <button class="btn nav-top-link" id="uploadBtn">上传</button>
            <button class="btn nav-top-link" id="myCenterTopBtn">我的</button>
            <div class="user-menu" id="userMenu">
                <div class="user-avatar" id="userAvatarBtn" title="${name}${roleLabel}">
                    <img src="${avatarUrl}" alt="${name}">
                </div>
                <div class="user-menu-dropdown" id="userMenuDropdown">
                    <button class="user-menu-item" id="myCenterBtn">我的</button>
                    <button class="user-menu-item" id="changePasswordBtn">修改密码</button>
                    <button class="user-menu-item" id="changeAvatarBtn">修改头像</button>
                    <button class="user-menu-item" id="logoutBtn">退出</button>
                </div>
            </div>
            <div class="language-switch">
                <button class="lang-btn active" data-lang="zh">中文</button>
                <button class="lang-btn" data-lang="en">EN</button>
            </div>
        `;
        
        // 绑定新按钮事件
        document.getElementById('uploadBtn').addEventListener('click', () => openModal(uploadModal));
        document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    } else {
        // 恢复，仅保留“登录”按钮（注册在登录弹窗中进行）
        navActions.innerHTML = `
            <button class="btn btn-outline" id="loginBtn">登录</button>
            <div class="language-switch">
                <button class="lang-btn active" data-lang="zh">中文</button>
                <button class="lang-btn" data-lang="en">EN</button>
            </div>
        `;
        
        // 重新绑定事件
        document.getElementById('loginBtn').addEventListener('click', () => openModal(loginModal));
    }
}

// 处理退出登录
function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUserUI();
    showHomeLayout();
    alert('已退出登录！');
}

// 设置响应式导航
function setupResponsiveNav() {
    // 初始检查
    checkScreenSize();
    // 初始进入首页布局，并刷新“我的”统计
    showHomeLayout();
    updateMyCounts();
    
    // 监听窗口大小变化
    window.addEventListener('resize', checkScreenSize);
}

// 检查屏幕大小
function checkScreenSize() {
    const width = window.innerWidth;
    
    if (width < 768) {
        // 移动端：仅折叠菜单，右上角登录始终可见
        navMenu.style.display = 'none';
        navActions.style.display = 'flex';
        mobileMenuToggle.style.display = 'block';
    } else {
        // 桌面端显示菜单
        navMenu.style.display = 'flex';
        navActions.style.display = 'flex';
        mobileMenuToggle.style.display = 'none';
    }
}

// 切换移动端菜单
function toggleMobileMenu() {
    if (navMenu.style.display === 'none' || !navMenu.style.display) {
        navMenu.style.display = 'flex';
    } else {
        navMenu.style.display = 'none';
    }
}

// 管理员审核相关逻辑（追加的实现会覆盖前面同名函数）

function isAdmin() {
    return currentUser && currentUser.role === 'ROLE_ADMIN';
}

function getCurrentDisplayName() {
    if (!currentUser) return '';
    return currentUser.username || currentUser.name || '用户';
}

function getCurrentAvatarUrl() {
    if (currentUser && currentUser.avatarUrl) {
        return buildImageUrl(currentUser.avatarUrl);
    }
    // 默认头像（当前示例使用固定图片）
    return `images/nkauj hmoob.jpg`;
}

// 从后端加载当前登录用户的所有作品（含待审核、已通过、未通过）
async function loadUserImages() {
    if (!currentUser || !authToken) {
        userUploadedImages = [];
        updateMyCounts();
        // 如果“我的”中心当前已打开，则刷新为空状态
        if (myCenterSection && !myCenterSection.classList.contains('hidden-view')) {
            renderMyImages();
        }
        return;
    }

    try {
        const resp = await fetch(`${API_BASE}/clothes?page=1&size=100`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        const res = await resp.json();
        if (res.code !== 200) {
            console.warn('loadUserImages failed:', res.msg);
            return;
        }

        const data = res.data || {};
        const list = Array.isArray(data.list) ? data.list : [];
        const author = getCurrentDisplayName() || '我';

        userUploadedImages = list.map(item => {
            const createdAt = item.createTime ? new Date(item.createTime).getTime() : 0;
            const dateStr = item.createTime ? item.createTime.split('T')[0] : '';
            const likes = typeof item.likes === 'number' ? item.likes : 0;
            return {
                id: item.id,
                url: buildImageUrl(item.imageUrl),
                title: item.name || '未命名服饰',
                description: item.description || '',
                author,
                date: dateStr,
                likes,
                country: item.category || '',
                branch: item.region || '',
                device: item.device || 'pc',
                tags: [item.category, item.region, item.device].filter(Boolean),
                isLocal: false,
                createdAt,
                status: item.status || 'PENDING',
                reviewReason: item.reviewReason || ''
            };
        });

        updateMyCounts();
        if (myCenterSection && !myCenterSection.classList.contains('hidden-view')) {
            renderMyImages();
        }
    } catch (error) {
        console.error('loadUserImages error', error);
    }
}

// 切换到首页主界面布局
function showHomeLayout() {
    if (homeSection) homeSection.classList.remove('hidden-view');
    if (galleryControlsSection) galleryControlsSection.classList.remove('hidden-view');
    if (gallerySection) gallerySection.classList.remove('hidden-view');
    if (footerEl) footerEl.classList.remove('hidden-view');
    if (myCenterSection) myCenterSection.classList.add('hidden-view');
    // 退出“我的”视图时，取消“我的”高亮
    setMyCenterNavActive(false);
}

// 打开“我的”图片中心
async function openMyCenter() {
    if (!currentUser || !authToken) {
        showToast('请先登录');
        openModal(loginModal);
        return;
    }

    // 确保先从后端加载当前用户的作品和审核状态
    await loadUserImages();

    renderMyImages();

    // 高亮“我的”，清除分类高亮
    clearNavCategoryHighlight();
    setMyCenterNavActive(true);

    // 隐藏首页横幅、图片展示区域和页脚，只显示“我的”模块
    if (homeSection) homeSection.classList.add('hidden-view');
    if (galleryControlsSection) galleryControlsSection.classList.add('hidden-view');
    if (gallerySection) gallerySection.classList.add('hidden-view');
    if (footerEl) footerEl.classList.add('hidden-view');
    if (myCenterSection) {
        myCenterSection.classList.remove('hidden-view');
        myCenterSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// 渲染“我的”图片（当前示例：显示已点赞的图片）
function renderMyImages() {
    if (!myGalleryGrid) return;

    myGalleryGrid.innerHTML = '';

    let myImages = [];

    if (myCurrentTab === 'works') {
        // 作品：默认展示当前用户所有非“未通过”的作品（包含待审核和已通过）
        myImages = userUploadedImages.filter(img => !img.status || img.status !== 'REJECTED');
    } else if (myCurrentTab === 'likes') {
        myImages = displayedImages.filter(img => likedImages.has(img.id));
    } else if (myCurrentTab === 'rejected') {
        // “未通过”Tab：仅展示审核状态为 REJECTED 的作品
        myImages = userUploadedImages.filter(img => img.status === 'REJECTED');
    }

    if (!myImages.length) {
        myGalleryGrid.innerHTML = '<p style="text-align:center;color:var(--text-secondary);">还没有图片，去浏览并点赞或上传几张试试吧～</p>';
        return;
    }

    myImages.forEach(image => {
        const deletable = myCurrentTab === 'works' || myCurrentTab === 'rejected';
        const card = createImageCard(image, { deletable });
        myGalleryGrid.appendChild(card);
    });
}

// 切换“我的图片”Tab
function setMyTab(tab) {
    if (myCurrentTab === tab) return;
    myCurrentTab = tab;

    if (myTabWorks && myTabLikes && myTabRejected) {
        myTabWorks.classList.remove('active');
        myTabLikes.classList.remove('active');
        myTabRejected.classList.remove('active');

        if (tab === 'works') myTabWorks.classList.add('active');
        if (tab === 'likes') myTabLikes.classList.add('active');
        if (tab === 'rejected') myTabRejected.classList.add('active');
    }

    renderMyImages();
}

// 更新“我的图片”统计数量
function updateMyCounts() {
    if (myWorksCount) {
        const worksCount = userUploadedImages.filter(img => !img.status || img.status !== 'REJECTED').length;
        myWorksCount.textContent = worksCount;
    }
    if (myLikesCount) {
        myLikesCount.textContent = likedImages.size;
    }
    if (myRejectedCount) {
        const rejectedCount = userUploadedImages.filter(img => img.status === 'REJECTED').length;
        myRejectedCount.textContent = rejectedCount;
    }
}

// 覆盖之前的 checkLoginStatus，实现从本地恢复 Token + 用户信息
function checkLoginStatus() {
    const savedUser = localStorage.getItem('currentUser');
    const savedToken = localStorage.getItem('authToken');
    const savedLikes = localStorage.getItem('likedImages');

    if (savedUser && savedToken) {
        currentUser = JSON.parse(savedUser);
        authToken = savedToken;
    } else {
        currentUser = null;
        authToken = null;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
    }

    if (savedLikes) {
        likedImages = new Set(JSON.parse(savedLikes));
    }

    updateUserUI();
    // 刷新页面时，根据已恢复的登录状态，从后端重新拉取“我的作品/未通过”数据
    if (currentUser && authToken) {
        loadUserImages();
    } else {
        userUploadedImages = [];
        updateMyCounts();
    }
}

// 覆盖之前的 updateUserUI，增加管理员审核入口
function updateUserUI() {
    if (currentUser && authToken) {
        const name = getCurrentDisplayName();
        const roleLabel = isAdmin() ? '（管理员）' : '';
        const avatarUrl = getCurrentAvatarUrl();

        navActions.innerHTML = `
            ${isAdmin() ? '<button class="btn btn-outline admin-btn" id="adminBtn">审核管理<span id="adminPendingBadge" class="admin-pending-badge"></span></button>' : ''}
            <button class="btn nav-top-link" id="uploadBtn">上传</button>
            <button class="btn nav-top-link" id="myCenterTopBtn">我的</button>
            <div class="user-menu" id="userMenu">
                <div class="user-avatar" id="userAvatarBtn" title="${name}${roleLabel}">
                    <img src="${avatarUrl}" alt="${name}">
                </div>
                <div class="user-menu-dropdown" id="userMenuDropdown">
                    <button class="user-menu-item" id="myCenterBtn">我的</button>
                    <button class="user-menu-item" id="changePasswordBtn">修改密码</button>
                    <button class="user-menu-item" id="changeAvatarBtn">修改头像</button>
                    <button class="user-menu-item" id="logoutBtn">退出</button>
                </div>
            </div>
            <div class="language-switch">
                <button class="lang-btn active" data-lang="zh">中文</button>
                <button class="lang-btn" data-lang="en">EN</button>
            </div>
        `;

        const uploadBtnEl = document.getElementById('uploadBtn');
        if (uploadBtnEl) {
            uploadBtnEl.addEventListener('click', () => openModal(uploadModal));
        }

        const myCenterTopBtn = document.getElementById('myCenterTopBtn');
        if (myCenterTopBtn) {
            myCenterTopBtn.addEventListener('click', () => {
                const dropdown = document.getElementById('userMenuDropdown');
                if (dropdown) dropdown.classList.remove('open');
                openMyCenter();
            });
        }

        const logoutBtnEl = document.getElementById('logoutBtn');
        if (logoutBtnEl) {
            logoutBtnEl.addEventListener('click', () => {
                handleLogout();
                const dropdown = document.getElementById('userMenuDropdown');
                if (dropdown) dropdown.classList.remove('open');
            });
        }

        const myCenterBtn = document.getElementById('myCenterBtn');
        if (myCenterBtn) {
            myCenterBtn.addEventListener('click', () => {
                const dropdown = document.getElementById('userMenuDropdown');
                if (dropdown) dropdown.classList.remove('open');
                openMyCenter();
            });
        }

        const changePasswordBtn = document.getElementById('changePasswordBtn');
        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', () => {
                const dropdown = document.getElementById('userMenuDropdown');
                if (dropdown) dropdown.classList.remove('open');
                openModal(changePasswordModal);
            });
        }

        const changeAvatarBtn = document.getElementById('changeAvatarBtn');
        if (changeAvatarBtn) {
            changeAvatarBtn.addEventListener('click', () => {
                const dropdown = document.getElementById('userMenuDropdown');
                if (dropdown) dropdown.classList.remove('open');
                openModal(changeAvatarModal);
            });
        }

        const userAvatarBtn = document.getElementById('userAvatarBtn');
        const userMenuDropdown = document.getElementById('userMenuDropdown');
        if (userAvatarBtn && userMenuDropdown) {
            userAvatarBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userMenuDropdown.classList.toggle('open');
            });
        }

        const adminBtn = document.getElementById('adminBtn');
        if (adminBtn) {
            adminBtn.addEventListener('click', openAdminPanel);
        }
    } else {
        // 未登录时，仅展示“登录”按钮和语言切换，注册入口在登录弹窗内
        navActions.innerHTML = `
            <button class="btn btn-outline" id="loginBtn">登录</button>
            <div class="language-switch">
                <button class="lang-btn active" data-lang="zh">中文</button>
                <button class="lang-btn" data-lang="en">EN</button>
            </div>
        `;

        document.getElementById('loginBtn').addEventListener('click', () => openModal(loginModal));
    }
}

// 覆盖之前的退出登录逻辑，新增清理 Token + 友好的提示
function handleLogout() {
    currentUser = null;
    authToken = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    updateUserUI();
    showToast('已退出登录！');
}

// 全局点击关闭用户菜单下拉
document.addEventListener('click', (e) => {
    const userMenu = document.getElementById('userMenu');
    const dropdown = document.getElementById('userMenuDropdown');
    if (!userMenu || !dropdown) return;

    if (!userMenu.contains(e.target)) {
        dropdown.classList.remove('open');
    }
});

// 打开管理员审核面板
async function openAdminPanel() {
    if (!isAdmin() || !authToken) {
        showToast('只有管理员可以访问审核页面');
        return;
    }
    await loadAdminClothes();
    openModal(adminModal);
}

// 加载待审核的服饰列表
async function loadAdminClothes() {
    adminClothesList.innerHTML = '<p>加载中...</p>';
    try {
        const resp = await fetch(`${API_BASE}/clothes?page=1&size=50`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        const res = await resp.json();
        if (res.code !== 200) {
            adminClothesList.innerHTML = `<p>加载失败：${res.msg || '未知错误'}</p>`;
            return;
        }

        const rawList = (res.data && res.data.list) ? res.data.list : [];
        const list = rawList.filter(item => item.status === 'PENDING');

        updateAdminPendingBadge(list.length);

        if (!list.length) {
            adminClothesList.innerHTML = '<p>当前没有待审核的图片。</p>';
            return;
        }

        adminClothesList.innerHTML = list.map(item => {
            const imageUrl = buildImageUrl(item.imageUrl);
            const device = item.device || '-';
            return `
            <div class="admin-item" data-id="${item.id}" style="border-bottom:1px solid #eee;padding:10px 0;">
                <div style="display:flex;gap:12px;">
                    ${imageUrl ? `<img src="${imageUrl}" alt="${item.name || ''}" style="width:80px;height:80px;object-fit:cover;border-radius:6px;">` : ''}
                    <div>
                        <div style="font-weight:600;margin-bottom:4px;">${item.name || '未命名服饰'} （ID: ${item.id}）</div>
                        <div style="font-size:0.9rem;color:#666;margin:4px 0;">
                            国家：${item.category || '-'} ｜ 支系：${item.region || '-'} ｜ 设备：${device}
                        </div>
                        <div style="font-size:0.9rem;color:#999;margin-bottom:6px;">
                            描述：${item.description || '-'}
                        </div>
                    </div>
                </div>
                <div style="font-size:0.9rem;color:#666;margin:4px 0;">
                    <button class="btn btn-outline" data-action="approve" data-id="${item.id}" style="margin-right:8px;">通过</button>
                    <button class="btn btn-outline" data-action="reject" data-id="${item.id}">驳回</button>
                </div>
            </div>
        `;
        }).join('');

        adminClothesList.querySelectorAll('button[data-action="approve"]').forEach(btn => {
            btn.addEventListener('click', () => reviewClothes(parseInt(btn.dataset.id, 10), true));
        });
        adminClothesList.querySelectorAll('button[data-action="reject"]').forEach(btn => {
            btn.addEventListener('click', () => reviewClothes(parseInt(btn.dataset.id, 10), false));
        });
    } catch (error) {
        console.error('loadAdminClothes error', error);
        adminClothesList.innerHTML = '<p>加载失败，服务器异常。</p>';
    }
}

// 更新审核管理弹窗右上角的待审核数量徽标
function updateAdminPendingBadge(count) {
    const badge = document.getElementById('adminPendingBadge');
    if (!badge) return;
    if (!count) {
        badge.style.display = 'none';
        badge.textContent = '';
    } else {
        badge.style.display = 'inline-flex';
        badge.textContent = count > 99 ? '99+' : String(count);
    }
}

// 审核单条服饰（通过 / 驳回）
async function reviewClothes(id, approved) {
    if (!authToken) {
        showToast('请先登录');
        return;
    }

    let url = `${API_BASE}/clothes/${id}/approve`;
    let options = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    };

    if (!approved) {
        const reason = prompt('请输入驳回原因：');
        if (!reason) {
            return;
        }
        url = `${API_BASE}/clothes/${id}/reject`;
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify({ reason });
    }

    try {
        const resp = await fetch(url, options);
        const res = await resp.json();
        if (res.code !== 200) {
            showToast(res.msg || '操作失败');
            return;
        }
        showToast(approved ? '已通过审核' : '已驳回该图片');
        await loadAdminClothes();
    } catch (error) {
        console.error('reviewClothes error', error);
        showToast('操作失败，服务器异常');
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', init);