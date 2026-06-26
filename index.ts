import { CacheContext } from "./cache";
import { PredictContext } from "./predict";
import { UGCMeta, UserInfo, PreloadTime } from "./interface";

export class App {
  cacheContext = new CacheContext({});
  predictContext = new PredictContext();
  userConfig: any;
  constructor() {
    this.userConfig = this.getUserConfig();
  }

  //  获取用户画像，人群分类，兴趣点等, 以及用户环境信息
  getUserContext() {
    // 预留预测算法所需数据
    const enviroment = {
      under_wifi: true,
      deviceInfo: {},
      // ...
    };
    return {
      id: "xxxx",
      group: "student",
      interests: ["game", "acg"],
      enviroment,
    };
  }

  // 获取用户配置
  getUserConfig(): { preloadStrategy: PreloadTime } {
    return {
      // 预加载策略
      preloadStrategy: "preVisit",
    };
  }
  loadUGCList(envInfo: any): UGCMeta[] {
    const userInfo = this.getUserContext();
    // 此处可插入自定义预测算法逻辑，前端传参控制
    const predictInfos = this.predictContext.getPredictInfos();

    // 根据用户画像及其他环境参数从接口匹配资讯, 读缓存中的UGCMeta去重
    const metaList: UGCMeta[] = [];
    this.cacheContext.preloadTask(metaList);
    return metaList;
  }

  // 生命周期hooks: 用于判断预加载时机，如 app 启动，下拉列表，资讯详情页的推荐展示等
  onAppInit() {
    if (this.userConfig.preloadStrategy === "appLoad") {
      this.loadUGCList({});
    }
  }

  //  获取资讯内容
  getUGCContentById(id: string) {
    // 读缓存
    let cachedContent = this.cacheContext.getCachedContent(id);
    if (!cachedContent) {
      //  无缓存则走接口请求
      cachedContent = {};
      // 写缓存, 方便下次读取
      this.cacheContext.setCache([]);
    }
    return cachedContent;
  }
}
