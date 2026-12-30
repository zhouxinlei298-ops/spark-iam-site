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

export const FEATURE_MATRIX: readonly FeatureGroup[] = [
  {
    name: '统一登录',
    icon: 'log-out',
    items: ['登录、注册、找回密码', '确认授权与安全验证', '单点登录（SSO 会话策略）'],
  },
  {
    name: '协议与令牌',
    icon: 'key-round',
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
    items: [
      '账号密码',
      '社交身份源（GitHub · Gitee）',
      'Passkey 登录与 RP 配置',
      '多因素认证：认证器、短信、Passkey',
      '风险密码',
    ],
  },
  {
    name: '组织与权限',
    icon: 'users',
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
    items: [
      '应用列表',
      'OAuth 客户端、端点信息',
      '认证流程配置',
      '认证页外观',
      '扩展属性配置',
    ],
  },
  {
    name: '安全审计与运维',
    icon: 'refresh-cw',
    items: [
      'IAM 安全审计',
      '登录日志、操作日志审计',
      '认证流程解析与敏感字段访问审计',
      '签名密钥与数据保护配置',
      '配置漂移检查与审计事件投递',
    ],
  },
];
