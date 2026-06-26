// 资讯内容主体
export interface UGCInfo {
  id: string;
  // 内容主体, 富文本
  content: string;
  // 媒体内容
  medias: string[];
}

export type UGCType = "news" | "moments" | "video" | "topic";

// 资讯内容元数据
export interface UGCMeta {
  id: string;
  // 资讯类型
  type: UGCType;
  // 资讯标签，用于匹配用户兴趣点
  tags: string[];
  // 时间
  date: string;
}

// 用户信息
export interface UserInfo {
  id: string;
  // 用户人群分类
  group: "student" | "working" | "retired" | "professional";
  // 兴趣点，用于匹配资讯, 优先使用兴趣点匹配，若无兴趣点则使用人群分类匹配
  interests: string[];
}

// 缓存元数据
export interface CacheInfoMeta {
  id: string;
  // 资讯 id
  contentId: string;
  // 初次缓存时间
  date: string;
  // 过期时间, 初次缓存及每次阅读时刷新过期时间
  expiredIn: number;
}

//  预加载策略
export type PreloadTime = "preVisit" | "appLoad";
