## Hmong Clothes 图片展示与管理平台

前后端分离的苗族服饰图片上传、审核、展示项目：
- 后端：Spring Boot 3 / Spring Security + JWT / Spring Data JPA / MySQL
- 前端：Vue 3 + Vite
- 数据库：MySQL（附建表脚本 `DB.sql`）

### 目录结构
- `back_end/`：后端代码（Spring Boot），主要配置见 `application.yaml`
- `front-end/`：前端代码（Vue 3 + Vite）
- `DB.sql`：初始化建表脚本

### 环境要求
- Node.js 18+ / npm
- JDK 17+
- MySQL 8.x（或兼容版本）
- Maven（后端构建）

### 快速开始
1. 数据库
   - 创建数据库（如 `DB1`），执行 `DB.sql` 建表，或让 JPA 自动建表。
2. 后端
   ```bash
   cd back_end/clothes_back_end
   mvn spring-boot:run
   ```
   - 默认端口 `8080`，context-path `/api`
   - MySQL 连接在 `src/main/resources/application.yaml`，默认 `root/123456`（请按需修改）
3. 前端（开发）
   ```bash
   cd front-end
   npm install
   npm run dev
   ```
   - Vite 代理 `/api` 到后端 `http://localhost:8080`
4. 前端（生产构建）
   ```bash
   npm run build
   ```

### 账号与权限
- 默认管理员（若库中不存在时自动创建）：`admin / 123456`
- 角色：`ROLE_ADMIN`（审核/全局操作）、`ROLE_USER`（上传/管理本人作品）、未登录用户可浏览公开列表。

### 静态资源与上传
- 本地上传目录映射 `/static/uploads/**`
- 允许格式：`png,jpg,jpeg,webp`（可在 `application.yaml` 调整）





