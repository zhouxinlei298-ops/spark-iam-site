export const SAMPLE_CALLBACK = 'https://report.example.com/callback';

export const STEPS = [
  { id: 'register', title: '新建应用', text: '填写应用地址和登录回调，', next: '记录客户端 ID。' },
  { id: 'configure', title: '核对客户端配置', text: '确认授权码模式和回调地址，', next: '从端点信息获取发现文档。' },
  { id: 'request', title: '发起登录', text: '由 OIDC 客户端生成请求，', next: '使用 PKCE 的 S256 方法。' },
  { id: 'callback', title: '验证登录结果', text: '核对回调并换取令牌，', next: '验证身份后建立应用会话。' },
] as const;

// 仅展示请求参数，授权端点和应用信息由各部署环境提供。
export const AUTH_PARAMS = [
  'response_type=code',
  'client_id=<客户端 ID>',
  'redirect_uri=<已登记的回调地址>',
  'scope=openid',
  'state=<本次请求的随机值>',
  'nonce=<本次登录的独立随机值>',
  'code_challenge=<PKCE 挑战值>',
  'code_challenge_method=S256',
].join('\n');
