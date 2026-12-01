# tces1 · Systems Atlas

`https://tces1.github.io/` 的项目导航首页。

## 工作方式

- 浏览器从 GitHub 公共 API 读取 `tces1` 账号的仓库。
- 自动展示启用了 GitHub Pages 的项目，排除根站点仓库。
- 已知项目通过 `script.js` 中的 `curated` 对象补充中文标题、说明和标签。
- GitHub API 不可用或达到限流时，自动使用内置项目索引。

## 本地预览

```bash
python3 -m http.server 8080
```

打开 <http://localhost:8080>。

## 技术特点

- 无框架、无构建工具、无第三方 CDN。
- Canvas 粒子网络和鼠标响应效果。
- 自动同步 GitHub Pages 项目。
- 搜索、快捷键和响应式布局。
- 支持 `prefers-reduced-motion`。
