# 资讯预加载与缓存系统说明

> 本文档根据当前代码内容生成，用于说明项目中已有的架构设计、关键模块、数据结构与可扩展算法点。

## 1. 项目概述

本项目是一个面向资讯类内容的前端预加载与缓存原型。代码围绕 UGC（User Generated Content，用户生成内容）资讯流展开，目标是在合适的生命周期时机提前获取资讯元数据，并通过缓存机制减少后续内容访问时的接口请求。

当前实现重点包括：

- 获取用户上下文，包括用户分组、兴趣点和环境信息。
- 根据预加载策略决定何时触发资讯列表加载。
- 预留预测算法入口，用于后续根据用户画像、行为和环境数据优化内容预加载。
- 预留缓存淘汰、缓存写入和自定义 hook 扩展能力。
- 定义资讯内容、资讯元数据、用户信息、缓存元数据和预加载策略等核心类型。

当前代码仍属于框架和策略骨架阶段，接口请求、预测逻辑、缓存内容持久化、缓存读取等部分以占位实现或注释形式保留。

## 2. 架构设计

整体架构由应用编排层、预测层、缓存层和类型定义层组成。

```text
App
 ├─ getUserContext()      获取用户画像和环境信息
 ├─ getUserConfig()       获取用户配置和预加载策略
 ├─ loadUGCList()         加载资讯元数据并触发预加载缓存
 ├─ onAppInit()           应用生命周期入口
 └─ getUGCContentById()   读取资讯内容，缓存未命中时回源

PredictContext
 └─ getPredictInfos()     预测算法扩展入口

CacheContext
 ├─ getCacheConfig()      获取不同资讯类型的缓存周期
 ├─ getCurrentCacheSize() 获取当前缓存占用
 ├─ clearCache()          缓存淘汰
 ├─ setCache()            写入缓存元数据
 ├─ preloadTask()         执行预加载缓存任务
 └─ getCachedContent()    从缓存读取资讯内容

interface.ts
 ├─ UGCInfo               资讯内容主体
 ├─ UGCMeta               资讯内容元数据
 ├─ UserInfo              用户信息
 ├─ CacheInfoMeta         缓存元数据
 └─ PreloadTime           预加载策略
```

### 2.1 分层职责

应用编排层由 `App` 类承担，负责串联用户上下文、预测信息、资讯列表加载、缓存预加载和内容读取流程。

预测层由 `PredictContext` 类承担，当前只提供 `getPredictInfos()` 占位方法，返回空对象。该层用于后续接入自定义预测算法。

缓存层由 `CacheContext` 类承担，负责缓存配置、缓存淘汰、缓存写入和缓存读取。当前代码实现了缓存元数据写入流程的骨架，并通过 hooks 预留自定义逻辑。

类型定义层由 `interface.ts` 提供，用于约束资讯内容、资讯元数据、用户信息、缓存元数据和预加载时机。

## 3. 核心流程

### 3.1 应用启动预加载

`App.onAppInit()` 是应用启动生命周期入口。当用户配置中的 `preloadStrategy` 为 `"appLoad"` 时，会调用 `loadUGCList({})` 触发资讯列表加载和预加载。

当前默认配置为：

```ts
{
  preloadStrategy: "preVisit"
}
```

因此，默认情况下应用启动时不会立即触发预加载，需要由访问前或其他业务生命周期显式调用 `loadUGCList()`。

### 3.2 资讯列表加载与预加载

`App.loadUGCList(envInfo)` 的流程如下：

1. 调用 `getUserContext()` 获取用户信息和环境信息。
2. 调用 `predictContext.getPredictInfos()` 获取预测信息。
3. 根据用户画像、环境参数和缓存中的 UGCMeta 去重结果匹配资讯。
4. 生成 `metaList`。
5. 调用 `cacheContext.preloadTask(metaList)` 执行预加载缓存任务。

当前代码中 `metaList` 为空数组，资讯匹配和接口请求逻辑尚未实现。

### 3.3 内容读取

`App.getUGCContentById(id)` 负责按资讯 ID 获取内容：

1. 优先调用 `cacheContext.getCachedContent(id)` 读取缓存。
2. 如果缓存未命中，则预留接口请求逻辑。
3. 请求成功后调用 `cacheContext.setCache([])` 写入缓存，方便下次读取。
4. 返回内容。

当前 `getCachedContent()` 返回空对象，实际缓存命中判断和内容读取逻辑尚未实现。

## 4. 关键模块

### 4.1 `index.ts`：应用编排模块

`index.ts` 导出 `App` 类，是系统主入口。

关键属性：

- `cacheContext`：缓存上下文，实例化自 `CacheContext`。
- `predictContext`：预测上下文，实例化自 `PredictContext`。
- `userConfig`：用户配置，当前包含预加载策略。

关键方法：

- `getUserContext()`：返回用户 ID、人群分类、兴趣点和环境信息。
- `getUserConfig()`：返回预加载策略配置。
- `loadUGCList()`：获取用户上下文和预测信息，并触发缓存预加载。
- `onAppInit()`：应用启动生命周期 hook。
- `getUGCContentById()`：按 ID 读取资讯内容。

### 4.2 `cache.ts`：缓存策略模块

`cache.ts` 导出 `CacheContext` 类，负责缓存生命周期管理。

关键配置：

- `cacheKey`：缓存 key，当前值为 `"CACHE_KEY"`。
- `maxCacheSize`：最大缓存占用，当前值为 `512000000`。
- `hooks`：缓存清理和缓存写入前后的扩展 hook。

缓存周期配置由 `getCacheConfig()` 返回：

| 类型 | 缓存周期 |
| --- | --- |
| `news` | 3 天 |
| `video` | 1 天 |
| `topic` | 7 天 |
| `default` | 1 天 |

`clearCache(cacheSize)` 的默认淘汰逻辑设计为两步：

1. 对比时间戳，清理已过期缓存。
2. 当 `当前缓存大小 + 待写入大小 > 最大缓存大小` 时，按过期时间排序清理末端缓存。

当前淘汰细节仍为注释占位。

`setCache(list)` 负责将资讯元数据转换为缓存元数据，并写入 `localStorage`。注释中说明资讯内容主体应写入 IndexedDB 或其他持久化存储。

### 4.3 `predict.ts`：预测算法模块

`predict.ts` 导出 `PredictContext` 类。

当前仅包含：

```ts
getPredictInfos() {
  return {};
}
```

该模块是预测算法扩展点，可用于输出资讯候选集、排序分数、内容类型偏好、预估访问概率或缓存优先级等信息。

### 4.4 `interface.ts`：类型定义模块

`interface.ts` 定义了系统核心数据结构。

`UGCInfo` 表示资讯内容主体：

- `id`：内容 ID。
- `content`：富文本内容。
- `medias`：媒体资源列表。

`UGCMeta` 表示资讯元数据：

- `id`：内容 ID。
- `type`：资讯类型。
- `tags`：资讯标签，用于匹配用户兴趣点。
- `date`：资讯时间。

`UserInfo` 表示用户信息：

- `id`：用户 ID。
- `group`：用户人群分类。
- `interests`：兴趣点。注释中说明优先使用兴趣点匹配，若无兴趣点则使用人群分类匹配。

`CacheInfoMeta` 表示缓存元数据：

- `id`：缓存记录 ID。
- `contentId`：资讯 ID。
- `date`：初次缓存时间。
- `expiredIn`：过期时间。注释中说明初次缓存和每次阅读时会刷新过期时间。

`PreloadTime` 表示预加载策略：

- `"preVisit"`：访问前预加载。
- `"appLoad"`：应用加载时预加载。

## 5. 扩展算法设计

当前代码在 `loadUGCList()`、`PredictContext.getPredictInfos()` 和 `CacheContext` hooks 中预留了算法扩展点。

### 5.1 资讯匹配算法

可在 `App.loadUGCList()` 中扩展资讯匹配逻辑：

1. 优先使用 `UserInfo.interests` 与 `UGCMeta.tags` 匹配。
2. 当用户无兴趣点时，使用 `UserInfo.group` 做兜底匹配。
3. 结合 `enviroment.under_wifi`、设备信息等环境参数控制预加载数量和媒体类型。
4. 读取已有缓存中的 UGCMeta，对候选内容去重，避免重复预加载。

一个可扩展的评分思路：

```text
score = 兴趣匹配分 + 人群匹配分 + 时效性分 + 环境适配分 - 已缓存惩罚分
```

### 5.2 预加载策略扩展

当前 `PreloadTime` 支持 `"preVisit"` 和 `"appLoad"`。后续可以扩展更多触发时机，例如：

- 列表下拉刷新后预加载下一屏内容。
- 详情页阅读时预加载相关推荐。
- 网络从蜂窝切换到 Wi-Fi 时补充预加载。
- 用户停留时间达到阈值后预加载高概率访问内容。

### 5.3 缓存淘汰算法

`CacheContext.clearCache()` 已预留默认淘汰逻辑。后续可以实现：

- TTL 淘汰：优先删除已过期缓存。
- 按过期时间排序淘汰：空间不足时删除最接近过期或已经失效的数据。
- LRU 淘汰：根据最近访问时间删除长期未访问内容。
- 类型权重淘汰：对 `topic`、`news`、`video` 等类型设置不同保留优先级。
- 网络敏感淘汰：在 Wi-Fi 场景保留大媒体内容，在非 Wi-Fi 场景减少视频缓存。

### 5.4 缓存写入扩展

`CacheContext` 构造函数支持注入 hooks：

- `beforeCacheClear`
- `afterCacheClear`
- `beforeCacheSet`
- `afterCacheSet`

这些 hook 可用于扩展日志、埋点、调试、缓存压缩、写入校验和业务自定义清理策略。

## 6. 存储设计

当前代码中的存储策略为：

- 缓存元数据写入 `localStorage`。
- 资讯内容主体和媒体内容预留写入 IndexedDB 或其他持久化存储。

这种设计适合将轻量元数据和重内容分开管理：

- `localStorage` 适合保存少量、结构简单、读取频繁的缓存索引。
- IndexedDB 更适合保存富文本、媒体资源、大体积内容或需要异步读写的数据。

当前 `setCache()` 中读取 `this.cacheKey`，但写入时使用的是 `"CacheInfoMeta"`。如果后续实现完整缓存逻辑，需要统一缓存 key，避免读取和写入不一致。

## 7. 当前实现状态与注意事项

以下能力已经具备代码骨架：

- 应用入口和生命周期 hook。
- 用户上下文与用户配置获取。
- 预测算法入口。
- 缓存配置和缓存周期定义。
- 缓存清理与写入 hook。
- 资讯内容、元数据、用户信息、缓存元数据类型定义。

以下能力仍为占位或待实现：

- 真实资讯接口请求。
- 根据用户画像和预测信息匹配资讯。
- 缓存中的 UGCMeta 去重。
- 实际缓存大小计算。
- 过期缓存清理。
- 空间不足时的淘汰排序。
- 资讯内容主体写入 IndexedDB。
- `getCachedContent(id)` 的真实读取逻辑。
- 缓存命中后刷新过期时间。
- `localStorage` 读取为空时的容错处理。

## 8. 后续演进建议

1. 补全缓存读写闭环：统一缓存 key，处理空缓存、异常 JSON 和缓存命中逻辑。
2. 实现缓存元数据与内容主体分离存储：元数据保存在 `localStorage`，内容保存在 IndexedDB。
3. 完成 `clearCache()` 中的 TTL 和空间淘汰逻辑。
4. 为 `PredictContext` 定义明确的输入和输出类型。
5. 在 `loadUGCList()` 中实现兴趣匹配、用户分组兜底、缓存去重和候选排序。
6. 增加单元测试覆盖缓存周期计算、缓存写入、缓存淘汰和内容读取流程。
