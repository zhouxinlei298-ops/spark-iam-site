/**
 * 功能全景：七组，每一项都是管理控制台里的一个页面、菜单或配置项。
 * 来源：原落地页 LoginStory.vue 的 MATRIX（文案未改），供首页功能目录区使用。
 */
export interface FeatureGroup {
  name: string;
  icon: string;
  items: readonly string[];
}

export const FEATURE_MATRIX: readonly FeatureGroup[] = [
  {
    name: '统一登录',
    // icons.ts 的 lock/workflow 只有开放 path 片段，显示残缺；换用完整图形
    icon: 'log-out',
    items: ['登录', '注册', '找回密码', '确认授权', '安全验证', '单点登录（SSO 会话策略）'],
  },
  {
    name: '协议与令牌',
    icon: 'key-round',
    items: ['OAuth 2.0 / 2.1 授权服务器', 'OpenID Connect 提供方', '授权码 + PKCE', '令牌签发与刷新', 'Scope 目录', 'API 资源目录'],
  },
  {
    name: '身份源与验证',
    icon: 'globe',
    items: [
      '账号密码',
      '社交身份源：供应商目录、租户社交配置、标准社交绑定',
      'Passkey：Passkey RP 配置',
      '多因素认证：认证器、短信验证码、Passkey',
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
      '职位管理、岗位类别、岗位管理',
      '角色类别、角色管理',
      '菜单管理',
    ],
  },
  {
    name: '应用接入',
    icon: 'grid',
    items: ['应用列表', 'OIDC 客户端配置', '协议配置：资源 URI、受众', '认证流程配置', '认证页外观', '扩展属性配置'],
  },
  {
    name: '安全与审计',
    icon: 'scroll-text',
    items: [
      'IAM 安全审计',
      '登录日志审计',
      '操作日志审计',
      'Flow 解析审计',
      '受保护字段揭示审计',
      '安全审计 Outbox',
      '数据保护配置',
      'IAM 签名密钥',
    ],
  },
  {
    name: '平台与运维',
    icon: 'refresh-cw',
    items: ['租户初始化模板', '平台默认 Flow、租户 Flow', 'SMTP 邮件配置', '工单管理', '配置漂移体检', '缓存管理', '事件 Outbox'],
  },
];
