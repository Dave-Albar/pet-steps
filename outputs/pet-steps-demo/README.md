# 步数养宠 · 演示站（Vercel 部署说明）

本目录是自包含静态站点：`index.html` 单文件（零依赖、零构建），
`vercel.json` 提供 clean URLs 与基础安全头。部署到 Vercel 后，
任何人打开网址即可体验完整交互流程。

## 方式一：拖拽部署（最快，无需命令行）

1. 打开 https://vercel.com/new（需登录 Vercel 账号，可用 GitHub 账号登录）
2. 把本目录（`outputs/pet-steps-demo/`）整个文件夹拖进页面
3. 点击 Deploy，等待数秒
4. 部署完成后得到 `https://<project>.vercel.app` 网址，可直接分享

## 方式二：Vercel CLI（需要本机可联网）

```bash
npm i -g vercel
vercel login          # 首次需浏览器授权
cd outputs/pet-steps-demo
vercel --prod         # 第一次部署会创建项目并询问配置，直接回车即可
```

## 方式三：从 Git 仓库导入

先把项目推送到 GitHub（建议在仓库根 `git init && git add . && git commit`），
然后在 Vercel Dashboard → Add New Project → Import 该仓库：

- Framework Preset：Other
- Root Directory：`outputs/pet-steps-demo`
- Build Command / Output Directory：留空（纯静态）

之后每次 push 到默认分支会自动重新部署。

## 自定义域名（可选）

Vercel Dashboard → 项目 → Settings → Domains，添加你的域名并按提示配置 DNS。
