/**
 * 站点部署前缀：默认按根路径（base '/'）部署；GitHub Pages 等子路径部署时，
 * 构建前设置 PUBLIC_BASE（如 /spark-iam-site），静态资源与站内链接统一经 withBase 拼接。
 */
const prefix = import.meta.env.BASE_URL.replace(/\/+$/, '');

export const withBase = (path: string) => prefix + path;
