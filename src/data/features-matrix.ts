/**
 * 功能全景：六组，每一项都是管理控制台里的一个页面、菜单或配置项。
 * 来源：原落地页 LoginStory.vue 的 MATRIX 七组（2026-12-29 首页改版合并为六组：
 * 「平台与运维」的低频项并入「安全审计与运维」，其余按语义归组并精选）。
 * icon 必须是 icons.ts 里存在的键（lock/workflow 等片段图形不可用）。
 */
export interface FeatureGroup {
  name: string;
  icon: string;
  items: readonly string[];
}

/** 卡片右上角的 mono 类别角标（rustfs 式小标签）。 */
export interface FeatureGroup {
  name: string;
  icon: string;
  tag: string;
  items: readonly string[];
}

export const FEATURE_MATRIX: readonly FeatureGroup[] = [
  {
    name: '统一登录',
    icon: 'log-out',
    tag: 'SSO',
    items: ['登录、注册、找回密码', '确认授权与安全验证', '单点登录（SSO 会话策略）'],
  },
  {
    name: '协议与令牌',
    icon: 'key-round',
    tag: 'PROTOCOL',
    items: [
      'OAuth 2.0 / 2.1 授权服务器',
      'OpenID Connect 提供方',
      '授权码 + PKCE',
      '令牌签发与刷新',
      'Scope 目录、API 资源目录',
    ],
  },
  {
    name: '身份源与验证',
    icon: 'globe',
    tag: 'IDP',
    items: [
      '账号密码',
      '社交身份源（GitHub · Gitee）',
      'Passkey：Passkey RP 配置',
      '多因素认证：认证器、短信、Passkey',
      '风险密码',
    ],
  },
  {
    name: '组织与权限',
    icon: 'users',
    tag: 'TENANT',
    items: [
      '租户管理',
      '组织类别、组织列表',
      '用户列表、用户组管理',
      '职位、岗位、角色与菜单管理',
    ],
  },
  {
    name: '应用接入',
    icon: 'grid',
    tag: 'APP',
    items: [
      '应用列表',
      'OIDC 客户端配置',
      '认证流程配置',
      '认证页外观',
      '扩展属性配置',
    ],
  },
  {
    name: '安全审计与运维',
    icon: 'refresh-cw',
    tag: 'AUDIT',
    items: [
      'IAM 安全审计',
      '登录日志、操作日志审计',
      'Flow 解析、受保护字段揭示审计',
      'IAM 签名密钥、数据保护配置',
      '配置漂移体检、缓存与事件 Outbox',
    ],
  },
];
