import type { UGCMeta } from "./interface";

export class CacheContext {
  cacheKey: string = "CACHE_KEY";
  // 最大缓存占用
  maxCacheSize: number = 512000000;

  // 预留hooks 函数，用于插拔自定义 cache set cache clear 逻辑
  hooks: {
    beforeCacheClear?: (data: any) => void;
    afterCacheClear?: (data: any) => void;
    beforeCacheSet?: (data: any) => void;
    afterCacheSet?: (list: any) => void;
  };

  constructor(hooks: any) {
    this.hooks = hooks;
  }

  // 获取用户缓存配置
  getCacheConfig(): { cachePeriedList: any } {
    return {
      // 缓存时间配置
      cachePeriedList: [
        // 新闻过期时间 3 天
        { type: "news", cachePeriod: 3 * 24 * 3600 },
        { type: "video", cachePeriod: 1 * 24 * 3600 },
        // 专题过期时间 7 天
        { type: "topic", cachePeriod: 7 * 24 * 3600 },
        { type: "default", cachePeriod: 1 * 24 * 3600 },
      ],
    };
  }

  // 获取当前缓存占用情况
  getCurrentCacheSize(): number {
    return 999;
  }
  // 根据缓存时间及当前存储空间占用情况清理缓存
  clearCache(cacheSize: number) {
    this.hooks?.beforeCacheClear?.({});
    // 默认淘汰逻辑：
    // step1: 对比时间戳清理已过期缓存
    if (this.getCurrentCacheSize() + cacheSize > this.maxCacheSize) {
      // step2: 按过期时间排序清理末端缓存
    }
    // 自定义的淘汰逻辑
    this.hooks?.afterCacheClear?.({});
  }

  // 写入缓存，元数据写入 localStorate，内容及主体写入 indexDB 或其他持久化存储
  setCache(list: UGCMeta[]) {
    this.hooks?.beforeCacheSet?.({});
    const { cachePeriedList } = this.getCacheConfig();
    const cacheList = list.map((item) => ({
      ...item,
      date: Date.now(),
      expiredIn: cachePeriedList.find(
        (i: any) => item.type === i.type || i.type === "default",
      )!.cachePeriod,
    }));
    const currentList = JSON.parse(
      localStorage.getItem(this.cacheKey) as string,
    );
    localStorage.setItem(
      "CacheInfoMeta",
      JSON.stringify([...currentList, ...cacheList]),
    );
    // 资讯内容及主体写入 indexDB 或其他持久化存储

    this.hooks?.afterCacheSet?.({});
  }

  // 预加载资讯列表
  preloadTask(list: UGCMeta[]) {
    // 先检查是否有过期缓存， 计算待写入缓存大小 cacheSize
    const cacheSize = 999;
    this.clearCache(cacheSize);
    // 写入缓存
    this.setCache(list);
  }

  // 从缓存取内容
  getCachedContent(id: string) {
    return {};
  }
}
