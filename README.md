# weaver-girl-roundmap

Weaver-Girl 切面底座的产品架构补齐路线图。站点地址：

**https://weaver-girl.github.io/weaver-girl-roundmap/**

页面基于 2026-12-05 的 `main @ 1827a8c1` 评估，回答三个问题：

- 八层能力拼图现在各拼到哪一步；
- 还差哪六个结构性缺口，为什么它们比“再加插件”更重要；
- 接下来 12 个月、100B token 怎么拆、怎么验收、怎么管控。

执行计划部分包含 8 条工作流、43 个 epic、130 个控制任务、5 个里程碑、
10 条风险、8 道质量门禁，以及与 126 个插件对应的证据矩阵。
评估依据全部指向仓库内的文档、测试与 bench，页尾有直达链接。

文字基线见 [docs/program/README.md](docs/program/README.md)。

## 技术栈

- React 19 + TypeScript 5.8
- Vite 6
- 无 UI 框架、无运行时依赖，纯手写 CSS（深浅双主题）

## 本地开发

```bash
npm ci
npm run dev
```

## 构建

```bash
npm run validate   # 校验计划数据：ID、依赖、epic、预算、叶子数
npm run build      # validate + tsc -b + vite build，产物在 dist/
npm run preview    # 本地预览生产构建
```

项目站点部署在 `/<repo>/` 子路径下。构建时用 `BASE_PATH` 覆盖资源前缀：

```bash
BASE_PATH=/weaver-girl-roundmap/ npm run build
```

GitHub Actions 的 `pages.yml` 会按仓库名自动推导该值，推送 `main` 即部署。

## 改内容

- **评估与叙事**：`src/content.ts`（八层评分、六个缺口、家族节点、P0/P1/P2、依据链接）。
- **执行计划**：`src/data/program.json`（工作流、epic、里程碑、预算、风险、指标、门禁、证据矩阵）。
- **任务库**：`src/data/backlog.json`（130 个控制任务的依赖、验收、产物、叶子范围、预算）。
- **接口草案**：`src/data/contracts.ts`（9 个 Java 8 公开原语）。

改完跑 `npm run validate && npm run build`。数据不闭合时 CI 不会部署。

## 边界

这是一份架构评估与年度计划建议，不是排期或交付承诺；百分比是评估值，不是精确度量。
底座与产品的分工以 `weaver-girl/docs/positioning.md` 和
`docs/ant-aspect-base-decision.md` 为准。

## License

MIT
