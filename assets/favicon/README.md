# Favicon 源文件

`favicon-master.png` 是 favicon 的唯一源文件，要求为 **512×512 或更大的正方形 PNG**。

它独立于站点头像资源，更换头像不会影响 favicon。

## 更换 favicon

1. 替换 `assets/favicon/favicon-master.png`
2. 运行：

```bash
pnpm generate:favicon
```

3. 提交 `public/` 下生成的产物：

- `favicon.ico`
- `favicon-16x16.png`
- `favicon-32x32.png`
- `apple-touch-icon.png`

不要直接编辑 `public/` 下的 favicon 产物，它们会被生成脚本覆盖。