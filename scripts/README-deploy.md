# 阿里云OSS自动部署脚本

这个脚本用于将`dist`目录下的所有文件自动上传到阿里云OSS，并支持CDN缓存刷新功能。

## 使用方法

### 1. 配置阿里云OSS信息

确保`.env.deploy`文件中包含以下配置：

```bash
# 必需配置
OSS_ACCESS_KEY_ID=你的AccessKeyId
OSS_ACCESS_KEY_SECRET=你的AccessKeySecret
OSS_BUCKET=你的OSS存储桶名称

# 可选配置
OSS_ENDPOINT=oss-cn-beijing-internal.aliyuncs.com
OSS_PREFIX=active-crm-admin  # 文件上传前缀，如果不设置则直接上传到根目录

# CDN配置（可选）
CDN_REFRESH_ENABLED=true    # 是否启用CDN刷新
CDN_DOMAIN=your-cdn-domain.com  # CDN域名
CDN_OBJECT_PATH=active-crm-admin  # CDN对象路径，默认与OSS_PREFIX相同
CDN_ACCESS_KEY_ID=  # CDN专用访问密钥（可选，如果不设置将使用OSS密钥）
CDN_ACCESS_KEY_SECRET=  # CDN专用访问密钥（可选，如果不设置将使用OSS密钥）
CDN_FAIL_SILENTLY=true  # CDN刷新失败时是否静默失败（true/false）
```

### 2. 执行部署

#### 方式一：构建并部署（推荐）

```bash
npm run deploy
```

这个命令会先执行构建，然后将构建产物上传到OSS，并自动刷新CDN缓存。

#### 方式二：仅上传已有dist目录

```bash
npm run deploy:oss
```

这个命令仅上传已有的dist目录内容，不执行构建，但会刷新CDN缓存。

## 脚本特性

- **并发上传**：支持并发上传多个文件，提高上传效率
- **失败重试**：上传失败的文件会自动重试，默认重试3次
- **进度显示**：实时显示上传进度
- **路径保持**：保持本地目录结构，上传到OSS时会保持相同的相对路径
- **错误处理**：详细的错误信息，便于排查问题
- **CDN刷新**：上传完成后自动刷新CDN缓存，确保最新内容立即生效
- **智能缓存策略**：根据文件类型自动设置不同的缓存策略

## 缓存策略

脚本会根据文件类型自动设置不同的缓存策略：

- **HTML文件**：设置 `no-cache, no-store, must-revalidate`，确保HTML文件不被缓存，更新后立即生效
- **其他文件**（JS、CSS、图片等）：设置 `max-age=31536000`（1年），强制缓存，提高加载速度

这种策略的优势：

- HTML文件更新后立即生效，无需等待缓存过期
- 静态资源（JS、CSS、图片等）被长期缓存，提高加载速度
- 当静态资源文件名包含哈希值时，内容变化会自动生成新文件名，避免缓存问题

## CDN刷新功能

当启用CDN刷新功能后，脚本会在所有文件上传完成后，自动调用阿里云CDN API刷新缓存：

1. 刷新所有上传文件的URL
2. 显示刷新任务ID
3. 提示缓存生效时间（通常5-10分钟）

### CDN刷新注意事项

1. 确保AccessKey有CDN刷新权限
2. CDN域名需要已配置并指向OSS存储桶
3. 刷新频率有限制，避免短时间内多次刷新
4. 大量文件刷新可能需要较长时间生效
5. 如果CDN刷新失败，可以通过设置 `CDN_FAIL_SILENTLY=true` 来继续部署而不中断
6. 如果需要使用CDN专用密钥，可以配置 `CDN_ACCESS_KEY_ID` 和 `CDN_ACCESS_KEY_SECRET`

## 注意事项

1. 确保`.env.deploy`文件中的OSS配置正确
2. 确保OSS存储桶已创建并有写入权限
3. 如果使用内网endpoint，确保部署环境在阿里云内网环境中
4. 大文件上传可能会比较慢，请耐心等待
5. CDN刷新有频率限制，请合理控制刷新频率

## 自定义配置

可以在`scripts/deploy-oss.js`文件中修改以下配置：

```javascript
const config = {
  distFolder: "dist", // 本地构建目录
  ossPrefix: "", // OSS文件前缀
  excludeFiles: [], // 需要排除的文件模式
  concurrency: 5, // 并发上传数量
  retry: 3 // 失败重试次数
}
```
