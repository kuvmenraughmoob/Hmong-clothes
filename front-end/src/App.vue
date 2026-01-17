<script setup>
</script>

<template>
  <div class="page-wrapper">
    <!-- 导航栏 -->
    <nav class="navbar">
      <div class="nav-container">
        <div class="nav-logo">
          <h1>Tsho Hmoob</h1>
          <!-- <span>Hmong Costume</span> -->
        </div>
        <div class="nav-menu">
          <span class="nav-link" data-nav-category="country">国家</span>
          <span class="nav-link" data-nav-category="branch">支系</span>
          <span class="nav-link" data-nav-category="device">设备</span>
        </div>
        <div class="nav-actions">
          <button class="btn btn-outline" id="loginBtn">登录</button>
          <div class="language-switch">
            <button class="lang-btn active" data-lang="zh">中文</button>
            <button class="lang-btn" data-lang="en">EN</button>
          </div>
        </div>
        <div class="mobile-menu-toggle">
          <i class="fas fa-bars"></i>
        </div>
      </div>
    </nav>

    <!-- 主要内容区域 -->
    <main>
      <!-- 首页横幅 -->
      <section id="home" class="hero-section">
        <div class="hero-content hero-layout">
          <div class="hero-left">
            <h1 class="hero-title">探索苗族服饰之美</h1>
          </div>
          <div class="hero-center">
            <div class="hero-search">
              <input
                type="text"
                placeholder="nrhiav tsho Hmoob kuv hlub..."
                class="search-input"
              />
              <button class="search-btn"><i class="fas fa-search"></i></button>
            </div>
          </div>
          <div class="hero-right">
            <div class="hero-stats">
              <div class="stat-item">
                <span class="stat-number" id="totalImagesStat">1,200+</span>
                <span class="stat-label">精美图片</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">5+</span>
                <span class="stat-label">国家地区</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">5+</span>
                <span class="stat-label">主要支系</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 首页下方：筛选与视图控制区域 -->
      <section class="gallery-controls-section">
        <div class="container">
          <div class="gallery-controls">
            <div class="filter-tabs">
              <button class="filter-tab active" data-filter="all">全部</button>
              <button class="filter-tab" data-filter="china">中国</button>
              <button class="filter-tab" data-filter="laos">老挝</button>
              <button class="filter-tab" data-filter="vietnam">越南</button>
              <button class="filter-tab" data-filter="thailand">泰国</button>
              <button class="filter-tab" data-filter="usa">美国</button>
            </div>
            <div class="view-controls">
              <button class="view-btn active" data-view="grid"><i class="fas fa-th"></i></button>
              <button class="view-btn" data-view="list"><i class="fas fa-list"></i></button>
              <div class="sort-controls">
                <select id="sortSelect">
                  <option value="time_desc">最新</option>
                  <option value="time_asc">最早</option>
                  <option value="likes_desc">赞多</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 图片展示区域 -->
      <section id="gallery" class="gallery-section">
        <div class="container">
          <div class="gallery-grid" id="galleryGrid">
            <!-- 图片将通过JavaScript动态加载 -->
          </div>

          <div class="load-more">
            <button class="btn btn-outline" id="prevPageBtn">上一页</button>
            <button class="btn btn-outline" id="loadMoreBtn">加载更多</button>
          </div>
          <div class="page-info" id="pageInfo"></div>
        </div>
      </section>

      <!-- 我的图片中心 -->
      <section id="myCenter" class="gallery-section my-section hidden-view">
        <div class="container">
          <div class="my-tabs">
            <button class="my-tab active" id="myTabWorks">
              作品 <span class="my-tab-count" id="myWorksCount">0</span>
            </button>
            <button class="my-tab" id="myTabLikes">
              点赞 <span class="my-tab-count" id="myLikesCount">0</span>
            </button>
            <button class="my-tab" id="myTabRejected">
              未通过 <span class="my-tab-count" id="myRejectedCount">0</span>
            </button>
          </div>

          <div class="gallery-grid" id="myGalleryGrid">
            <!-- 我的图片将通过JavaScript动态渲染 -->
          </div>
        </div>
      </section>
    </main>

    <!-- 页脚 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section text_style footer-hide-mobile">
            <h3>苗族服饰</h3>
            <p>传承文化，展示美丽</p>
            <p>Peb yog Hmoob os, yog peb twb tsis hlub Hmoob es, leej twg yuav hlub Hmoob ne?</p>
          </div>
          <div class="footer-section footer-hide-mobile">
            <h4>快速链接</h4>
            <ul>
              <li><a href="#home">首页</a></li>
              <li><a href="#gallery">图片库</a></li>
              <li><a href="#categories">分类</a></li>
            </ul>
          </div>
          <div class="footer-section">
            <h4>联系我们</h4>
            <p>Email:&nbsp;</p>
            <p>wechat:</p>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; 2025 苗族服饰图片网站. 保留所有权利.</p>
        </div>
      </div>
    </footer>

    <!-- 登录模态框 -->
    <div id="loginModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>用户登录</h2>
        <form id="loginForm">
          <div class="form-group">
            <input type="text" placeholder="用户名" required />
          </div>
          <div class="form-group">
            <input type="password" placeholder="密码" required />
          </div>
          <button type="submit" class="btn btn-primary">登录</button>
        </form>
        <p class="modal-switch">
          还没有账号？<a href="#" id="switchToRegister">立即注册</a>
        </p>
      </div>
    </div>

    <!-- 注册模态框 -->
    <div id="registerModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>用户注册</h2>
        <form id="registerForm">
          <div class="form-group">
            <input type="text" placeholder="用户名" required />
          </div>
          <div class="form-group password-group">
            <input type="password" placeholder="密码" required />
            <button type="button" class="password-toggle" aria-label="显示或隐藏密码"></button>
          </div>
          <div class="form-group password-group">
            <input type="password" placeholder="确认密码" required />
            <button type="button" class="password-toggle" aria-label="显示或隐藏确认密码"></button>
          </div>
          <button type="submit" class="btn btn-primary">注册</button>
        </form>
        <p class="modal-switch">
          已有账号？<a href="#" id="switchToLogin">立即登录</a>
        </p>
      </div>
    </div>

    <!-- 图片详情模态框 -->
    <div id="imageModal" class="modal">
      <div class="modal-content image-modal-content">
        <span class="close">&times;</span>
        <div class="image-detail">
          <div class="image-container">
            <img id="modalImage" src="" alt="" />
            <div class="image-actions">
              <button class="action-btn" id="likeBtn"><i class="far fa-heart"></i> 点赞</button>
              <button class="action-btn" id="downloadBtn" disabled>
                <i class="fas fa-download"></i> 下载
              </button>
              <button class="action-btn" id="shareBtn"><i class="fas fa-share"></i> 分享</button>
            </div>
          </div>
          <div class="image-info">
            <h3 id="imageTitle"></h3>
            <p id="imageDescription"></p>
            <div class="image-meta">
              <span class="meta-item"><i class="fas fa-user"></i> <span id="imageAuthor"></span></span>
              <span class="meta-item"><i class="fas fa-calendar"></i> <span id="imageDate"></span></span>
              <span class="meta-item"><i class="fas fa-tag"></i> <span id="imageTags"></span></span>
            </div>
            <div class="image-review-reason" id="imageReviewReasonContainer" style="display: none;">
              <h4 class="image-review-title">驳回原因</h4>
              <p id="imageReviewReason"></p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 上传模态框 -->
    <div id="uploadModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>上传</h2>
        <form id="uploadForm" enctype="multipart/form-data">
          <div class="form-group">
            <label for="imageFile">选择图片</label>
            <input type="file" id="imageFile" accept="image/png,image/jpeg,image/jpg,image/webp" required />
          </div>
          <div class="form-group">
            <label>
              <input
                type="text"
                placeholder="图片标题（最多20个字符，推荐用国际苗文）"
                maxlength="20"
                required
              />
            </label>
          </div>
          <div class="form-group">
            <label>
              <textarea
                placeholder="图片描述（最多100个字符，推荐用国际苗文）"
                rows="4"
                maxlength="100"
              ></textarea>
            </label>
          </div>
          <div class="form-group">
            <label>
              <select required>
                <option value="">选择国家</option>
                <option value="Suav">中国 (Suav)</option>
                <option value="Nplog">老挝 (Nplog)</option>
                <option value="Nyab Laj">越南 (Nyab Laj)</option>
                <option value="Thai">泰国 (Thai)</option>
                <option value="Mes Kas">美国 (Mes Kas)</option>
                <option value="other">其它</option>
              </select>
            </label>
          </div>
          <div class="form-group">
            <select required>
              <option value="">选择支系</option>
              <option value="Hmoob Dawb">白苗 (Hmoob Dawb)</option>
              <option value="Hmoob Ntsuab">青苗 (Hmoob Ntsuab)</option>
              <option value="Hmoob Dub">黑苗 (Hmoob Dub)</option>
              <option value="Hmoob Xauv">小花苗 (Hmoob Xauv)</option>
              <option value="wooden comb">木梳苗</option>
              <option value="other">其它</option>
            </select>
          </div>
          <div class="form-group">
            <select required>
              <option value="">选择设备</option>
              <option value="pc">PC端</option>
              <option value="mobile">手机端</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">上传图片</button>
        </form>
      </div>
    </div>

    <!-- 修改密码模态框 -->
    <div id="changePasswordModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>修改密码</h2>
        <form id="changePasswordForm">
          <div class="form-group">
            <input type="password" placeholder="原密码" required />
          </div>
          <div class="form-group">
            <input type="password" placeholder="新密码（至少6位）" required />
          </div>
          <div class="form-group">
            <input type="password" placeholder="确认新密码" required />
          </div>
            <button type="submit" class="btn btn-primary">保存</button>
        </form>
      </div>
    </div>

    <!-- 修改头像模态框 -->
    <div id="changeAvatarModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>修改头像</h2>
        <form id="avatarForm" enctype="multipart/form-data">
          <div class="form-group">
            <label for="avatarFile">选择头像图片</label>
            <input type="file" id="avatarFile" accept="image/png,image/jpeg,image/jpg,image/webp" required />
          </div>
          <div class="form-group" style="display: flex; flex-direction: column; align-items: center; gap: 12px;">
            <div
              class="avatar-crop-wrapper"
              style="width: 220px; height: 220px; border-radius: 50%; overflow: hidden; border: 2px solid #eee;"
            >
              <img id="avatarCropImage" alt="头像裁剪预览" style="max-width: 100%; display: block;" />
            </div>
            <p style="font-size: 0.85rem; color: #666; margin-top: 4px;">
              拖动图片调整位置，滚轮缩放，最终会显示为圆形头像
            </p>
          </div>
          <button type="submit" class="btn btn-primary">保存头像</button>
        </form>
      </div>
    </div>

    <!-- 管理员审核模态框 -->
    <div id="adminModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>图片审核管理</h2>
        <p style="margin-bottom: 10px; color: #666;">仅管理员账号可见，登录账号：admin / 123456</p>
        <div id="adminClothesList">
          <!-- 管理员审核列表通过 JavaScript 动态渲染 -->
        </div>
      </div>
    </div>
  </div>
</template>
