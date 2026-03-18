#!/usr/bin/env node

import fs from "node:fs"
import path from "node:path"
import Core from "@alicloud/pop-core"
import OSS from "ali-oss"
import dotenv from "dotenv"

// 加载部署环境变量
dotenv.config({ path: ".env.deploy" })

// 控制台输出美化工具
const colors = {
  reset: "\x1B[0m",
  bright: "\x1B[1m",
  dim: "\x1B[2m",
  red: "\x1B[31m",
  green: "\x1B[32m",
  yellow: "\x1B[33m",
  blue: "\x1B[34m",
  magenta: "\x1B[35m",
  cyan: "\x1B[36m",
  white: "\x1B[37m"
}

// 美化输出函数
const log = {
  title: (text: string) => console.log(`\n${colors.cyan}${colors.bright}═══ ${text} ═══${colors.reset}\n`),
  success: (text: string) => console.log(`${colors.green}✅ ${text}${colors.reset}`),
  error: (text: string) => console.log(`${colors.red}❌ ${text}${colors.reset}`),
  warning: (text: string) => console.log(`${colors.yellow}⚠️ ${text}${colors.reset}`),
  info: (text: string) => console.log(`${colors.blue}ℹ️ ${text}${colors.reset}`),
  progress: (text: string) => console.log(`${colors.magenta}📊 ${text}${colors.reset}`),
  file: (text: string) => console.log(`${colors.white}📄 ${text}${colors.reset}`),
  url: (text: string) => console.log(`${colors.cyan}🔗 ${text}${colors.reset}`),
  blank: () => console.log(""),
  separator: () =>
    console.log(`${colors.dim}────────────────────────────────────────${colors.reset}`)
}

// 阿里云OSS配置
// 直接使用endpoint配置，避免域名解析问题
const client = new OSS({
  accessKeyId: process.env.OSS_ACCESS_KEY_ID,
  accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
  bucket: process.env.OSS_BUCKET,
  endpoint: process.env.OSS_ENDPOINT, // 直接使用endpoint
  cname: false,
  isRequestPay: false,
  secure: true // 使用HTTPS
})

// 上传配置
const config = {
  distFolder: "dist",
  ossPrefix: process.env.OSS_PREFIX || "",
  excludeFiles: [], // 可以添加需要排除的文件模式
  concurrency: 5, // 并发上传数量
  retry: 3 // 失败重试次数
}

// CDN配置
const cdnConfig = {
  enabled: process.env.CDN_REFRESH_ENABLED === "true",
  domain: process.env.CDN_DOMAIN,
  objectPath: process.env.CDN_OBJECT_PATH || config.ossPrefix,
  accessKeyId: process.env.CDN_ACCESS_KEY_ID || process.env.OSS_ACCESS_KEY_ID,
  accessKeySecret: process.env.CDN_ACCESS_KEY_SECRET || process.env.OSS_ACCESS_KEY_SECRET,
  failSilently: process.env.CDN_FAIL_SILENTLY === "true" // CDN刷新失败时是否静默失败
}

/**
 * 递归获取目录下所有文件
 * @param dir 目录路径
 * @param fileList 文件列表
 * @returns 文件列表
 */
function getAllFiles(dir: string, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir)

  files.forEach((file) => {
    const filePath = path.join(dir, file)
    const stat = fs.statSync(filePath)

    if (stat.isDirectory()) {
      getAllFiles(filePath, fileList)
    } else {
      fileList.push(filePath)
    }
  })

  return fileList
}

/**
 * 上传单个文件到OSS
 * @param localFilePath 本地文件路径
 * @param ossFilePath OSS文件路径
 * @returns 上传结果
 */
async function uploadFile(localFilePath: string, ossFilePath: string): Promise<any> {
  try {
    // 根据文件扩展名设置缓存策略
    const ext = path.extname(localFilePath).toLowerCase()
    let cacheControl = "max-age=31536000" // 默认强制缓存1年

    if (ext === ".html") {
      cacheControl = "no-cache, no-store, must-revalidate" // HTML文件不缓存
    }

    const result = await client.put(ossFilePath, localFilePath, {
      headers: {
        "Cache-Control": cacheControl
      }
    })

    const relativePath = path.relative(config.distFolder, localFilePath)
    const cacheType = ext === ".html" ? "不缓存" : "强制缓存"
    log.file(`${relativePath} -> ${ossFilePath} (${cacheType})`)
    return result
  } catch (error) {
    const relativePath = path.relative(config.distFolder, localFilePath)
    const err = error as Error
    log.error(`上传失败: ${relativePath} - ${err.message}`)
    throw error
  }
}

/**
 * 批量上传文件
 * @param files 文件列表
 */
async function uploadFiles(files: string[]): Promise<void> {
  const totalFiles = files.length
  let successCount = 0
  let failCount = 0

  log.title("文件上传")
  log.info(`开始上传 ${totalFiles} 个文件到OSS...`)

  // 分批处理文件上传
  for (let i = 0; i < files.length; i += config.concurrency) {
    const batch = files.slice(i, i + config.concurrency)

    const uploadPromises = batch.map(async (localFilePath: string) => {
      // 计算相对路径
      const relativePath = path.relative(config.distFolder, localFilePath)
      // 替换路径分隔符为URL格式
      const normalizedPath = relativePath.replace(/\\/g, "/")
      // 构建OSS文件路径
      const ossFilePath = config.ossPrefix
        ? `${config.ossPrefix}/${normalizedPath}`
        : normalizedPath

      // 重试机制
      for (let retry = 0; retry < config.retry; retry++) {
        try {
          await uploadFile(localFilePath, ossFilePath)
          successCount++
          return
        } catch {
          if (retry < config.retry - 1) {
            log.warning(`重试上传 (${retry + 1}/${config.retry}): ${relativePath}`)
            await new Promise(resolve => setTimeout(resolve, 1000))
          }
        }
      }

      log.error(`上传失败，已达最大重试次数: ${relativePath}`)
      failCount++
    })

    await Promise.allSettled(uploadPromises)

    // 显示进度
    const progress = Math.min(i + batch.length, totalFiles)
    const percentage = Math.round((progress / totalFiles) * 100)
    log.progress(`进度: ${progress}/${totalFiles} (${percentage}%)`)
  }

  log.blank()
  log.separator()

  if (failCount > 0) {
    log.error(`上传完成! 成功: ${successCount}, 失败: ${failCount}`)
    log.error(`有 ${failCount} 个文件上传失败`)
    process.exit(1)
  } else {
    log.success(`上传完成! 成功上传 ${successCount} 个文件`)
  }
}

/**
 * 刷新CDN缓存
 * @param urls 需要刷新的URL列表
 */
async function refreshCDN(urls: string[]): Promise<void> {
  if (!cdnConfig.enabled || !cdnConfig.domain) {
    log.info("CDN刷新未启用或未配置域名，跳过CDN刷新")
    return
  }

  try {
    log.info(`开始刷新CDN缓存...`)
    log.info(`刷新域名: ${cdnConfig.domain}`)
    log.info(`刷新URL数量: ${urls.length}`)

    // 创建CDN客户端
    const cdnClient = new Core({
      accessKeyId: cdnConfig.accessKeyId || "",
      accessKeySecret: cdnConfig.accessKeySecret || "",
      endpoint: "https://cdn.aliyuncs.com",
      apiVersion: "2018-05-10"
    })

    // 构建刷新参数
    const refreshParams = {
      Action: "RefreshObjectCaches",
      RegionId: "cn-beijing", // 根据实际情况调整
      ObjectPath: urls.join("\n"), // 多个URL用换行符分隔
      ObjectType: "File" // File: 文件刷新，Directory: 目录刷新
    }

    // 发起刷新请求
    const response = await cdnClient.request("RefreshObjectCaches", refreshParams, {
      method: "POST"
    }) as any

    if (response.Code === "OK") {
      log.success(`CDN刷新请求已提交，刷新ID: ${response.RefreshTaskId}`)
      log.info(`刷新了 ${urls.length} 个URL`)
      log.info("CDN缓存刷新通常需要5-10分钟生效")
    } else {
      log.error(`CDN刷新失败: ${response.Message || "未知错误"}`)
      log.error(`错误代码: ${response.Code || "未知"}`)
      log.error(`完整响应: ${JSON.stringify(response, null, 2)}`)

      // 如果不是静默失败，则退出程序
      if (!cdnConfig.failSilently) {
        log.error(
          "CDN刷新失败，部署终止。如需忽略CDN刷新错误，请在.env.deploy中设置 CDN_FAIL_SILENTLY=true"
        )
        process.exit(1)
      } else {
        log.warning("CDN刷新失败，但继续部署（已设置静默失败模式）")
      }
    }
  } catch (error) {
    const err = error as Error
    log.error(`CDN刷新过程中发生错误: ${err.message}`)

    // 尝试显示更详细的错误信息
    if ((error as any).data) {
      log.error(`错误数据: ${JSON.stringify((error as any).data, null, 2)}`)
    }

    if ((error as any).code) {
      log.error(`错误代码: ${(error as any).code}`)
    }

    // 如果不是静默失败，则退出程序
    if (!cdnConfig.failSilently) {
      log.error(
        "CDN刷新失败，部署终止。如需忽略CDN刷新错误，请在.env.deploy中设置 CDN_FAIL_SILENTLY=true"
      )
      process.exit(1)
    } else {
      log.warning("CDN刷新失败，但继续部署（已设置静默失败模式）")
    }
  }
}

/**
 * 主函数
 */
async function main() {
  try {
    log.title("阿里云OSS自动部署")

    // 检查dist目录是否存在
    if (!fs.existsSync(config.distFolder)) {
      log.error(`${config.distFolder} 目录不存在，请先执行构建命令`)
      process.exit(1)
    }

    // 获取所有文件
    const allFiles = getAllFiles(config.distFolder)

    // 过滤需要排除的文件
    const filesToUpload = allFiles.filter((file) => {
      return !config.excludeFiles.some(pattern => file.includes(pattern))
    })

    if (filesToUpload.length === 0) {
      log.warning("没有需要上传的文件")
      return
    }

    // 显示OSS配置信息
    log.title("部署配置")
    log.info(`存储桶: ${process.env.OSS_BUCKET}`)
    log.info(`终端节点: ${process.env.OSS_ENDPOINT || "(默认)"}`)
    log.info(`路径前缀: ${config.ossPrefix || "(无)"}`)
    log.info(`文件数量: ${filesToUpload.length}`)

    if (cdnConfig.enabled) {
      log.info(`CDN域名: ${cdnConfig.domain}`)
      log.info(`CDN路径: ${cdnConfig.objectPath}`)
    }

    log.separator()

    // 上传文件
    await uploadFiles(filesToUpload)

    log.blank()
    log.title("部署完成")
    log.success("所有文件已成功上传到阿里云OSS!")

    // 刷新CDN缓存
    if (cdnConfig.enabled && cdnConfig.domain) {
      log.blank()
      log.title("CDN缓存刷新")

      // 构建需要刷新的URL列表
      const refreshUrls = filesToUpload.map((file) => {
        const relativePath = path.relative(config.distFolder, file).replace(/\\/g, "/")
        const normalizedPath = cdnConfig.objectPath
          ? `${cdnConfig.objectPath}/${relativePath}`
          : relativePath
        return `https://${cdnConfig.domain}/${normalizedPath}`
      })

      await refreshCDN(refreshUrls)
    }

    log.blank()
    log.title("部署成功")
    log.success("部署任务已全部完成!")
  } catch (error) {
    log.blank()
    log.title("部署失败")
    const err = error as Error
    log.error(`部署过程中发生错误: ${err.message}`)
    process.exit(1)
  }
}

// 执行主函数
main()
