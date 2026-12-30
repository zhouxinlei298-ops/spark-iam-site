// 独立官网与管理后台分开部署。未配置生产地址时只提供站内示例。
const configured = import.meta.env.PUBLIC_CONSOLE_URL?.trim();
if (configured && !/^https?:\/\//i.test(configured)) {
  throw new Error('PUBLIC_CONSOLE_URL 应为完整的 HTTP(S) 地址');
}
export const CONSOLE_HREF = configured ? new URL(configured).href : import.meta.env.DEV ? 'http://localhost:3000/' : undefined;

// 外部控制台在新标签页打开，保留官网上的接入步骤或演示状态。
export const CONSOLE_ATTRS = CONSOLE_HREF
  ? { target: '_blank', rel: 'noopener noreferrer', 'aria-label': '进入管理控制台（新标签页）' }
  : {};

export interface RepoLink {
  /** 托管平台名 */
  name: string;
  /** 仓库说明 */
  label: string;
  href: string;
  /** 平台标志（真实标志保留原色，不重绘） */
  icon: string;
  /** 深色标志：在浅色底上用墨色，在深色底上翻成纸色 */
  ink: boolean;
}

export const WEB_REPOS: RepoLink[] = [
  {
    name: 'Gitee',
    label: '前端 spark-user-web',
    href: 'https://gitee.com/sparkzxl/spark-user-web',
    icon: '/assets/icons/gitee.svg',
    ink: false,
  },
  {
    name: 'GitHub',
    label: '前端 spark-user-web',
    href: 'https://github.com/zhouxinlei298-ops/spark-user-web',
    icon: '/assets/icons/github.svg',
    ink: true,
  },
];

export const SERVER_REPOS: RepoLink[] = [
  {
    name: 'Gitee',
    label: '服务端 spark-iam-server',
    href: 'https://gitee.com/sparkzxl/spark-iam-server',
    icon: '/assets/icons/gitee.svg',
    ink: false,
  },
  {
    name: 'GitHub',
    label: '服务端 spark-iam-server',
    href: 'https://github.com/zhouxinlei298-ops/spark-iam-server',
    icon: '/assets/icons/github.svg',
    ink: true,
  },
];
