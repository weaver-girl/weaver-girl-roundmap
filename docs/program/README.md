# 12 个月执行计划

这是 Weaver-Girl 切面底座从“很好的切面库”走向“可承载多产品、可被第三方押注的切面平台”的年度程序。网站上的交互版本在仓库根目录的 React 应用里；本目录是同一份计划的文字基线。

- **周期**：2026-12-07 → 2027-11-30（12 个月）
- **容量**：100B token（上限，不是必须花完的指标）
- **结构**：8 条工作流 · 43 个 epic · 130 个控制任务 · 1,482–2,106 个叶子任务
- **基线**：`weaver-girl/weaver-girl` `main @ 1827a8c1`（2026-12-05 评估）

## 一条主线

先冻结契约，再让第二个产品验证契约；先有管控面，才能谈舰队；先把证据做成可查询的等级，第三方才敢把生产押上来。

```
Q1 契约与地基   Q2 多产品与证据   Q3 稳定与交付   Q4 生态与 2.0
A 产品契约      C 多产品隔离      B 管控面收口    G 生态与采用
D 插件 Harness  D 插件矩阵        E 稳定性        F 供应链
E 稳定性        B 管控面          F 交付          H 2.0 GA
```

## 工作流

| 代号 | 工作流 | 预算 | 一句话任务 |
| --- | --- | --- | --- |
| A | 产品契约 | 13B | Finding / Rule / Position / Registry 进入公开 API，open-iast 改为消费底座契约 |
| B | 管控面 | 15B | 协议、签名、mTLS、灰度、回滚、RBAC、舰队清单与审计 |
| C | 多产品隔离 | 12B | 产品命名空间、优先级、配额、熔断、kill switch、权限边界 |
| D | 插件覆盖 | 19B | 分级、Harness 2.0、TOP 30 smoke、JDK/框架矩阵、testedVersions |
| E | 稳定性 | 12B | JIT SIGSEGV、hot-add 重织、构造器/线程手递、性能与内存预算 |
| F | 交付与供应链 | 9B | Central、SBOM、provenance、可复现构建、air-gap、端点安全 |
| G | 生态与采用 | 7B | 示例、插件目录、模板 2.0、quick start、贡献流程 |
| H | 参考验证 | 8B | open-iast 迁移、第二产品 MVP、双产品场景、bench 与案例 |
| P | 计划与评审储备 | 5B | 跨流评审、返工、事故、季度重规划 |

预算合计 100B。详细口径见 [token-budget.md](token-budget.md)。

## 里程碑

| 门禁 | 日期 | 版本 | 退出条件（摘要） |
| --- | --- | --- | --- |
| G0 | 2026-12-31 | backlog v1 | 130 个任务全部有验收/产物/叶子范围；依赖无环；预算闭合 |
| G1 | 2027-02-28 | 1.2.0 | api 2.0 契约冻结；TCK ≥ 30；japicmp 基线建立；JIT 最小复现稳定 |
| G2 | 2027-05-31 | 1.3.0 | open-iast 迁移完成；第二产品 MVP 可跑；TOP 10 smoke 进 CI |
| G3 | 2027-08-31 | 2.0.0-rc.1 | 100 agent 可管控；双产品 72h；TOP 30 verified；TCK ≥ 60 |
| G4 | 2027-11-30 | 2.0.0 | Central 发布；SBOM/provenance；2.0 GA checklist 全绿 |

## 目录

- [token-budget.md](token-budget.md)：100B 的算术、预算包络、记账与停线规则
- [operating-model.md](operating-model.md)：拆解协议、任务状态、节奏、WIP、验证
- [quality-gates.md](quality-gates.md)：8 道门禁、完成的定义、证据布局、发布通道
- [risk-register.md](risk-register.md)：10 条主要风险、触发条件与缓解动作

## 数据与校验

计划的结构化来源：

```
src/data/program.json   工作流、epic、里程碑、预算、风险、指标、门禁、证据家族
src/data/backlog.json   130 个控制任务：依赖、验收、产物、叶子范围、预算
src/data/contracts.ts   9 个公开原语的 Java 8 接口草案
src/data/types.ts       计划的 TypeScript 类型
```

改动后必须通过：

```bash
npm run validate   # ID/依赖/epic/预算/叶子数一致性
npm run build      # validate + tsc + vite
```

`validate` 会检查任务 ID 唯一、依赖存在、每个任务恰好属于一个 epic、季度与月份一致、预算合计 100B、控制层 token 合计 6.99B、叶子数量与文案一致。CI 的 Pages 构建会跑同一套检查，数据不闭合就部署不出去。

## 不做什么

- 不做 APM 后端、存储、查询语言、托管 SaaS。
- 不把漏洞规则包、严重级策略、阻断策略塞进底座。
- 不在底座里长管理 UI；控制台独立交付。
- 不为了“插件数量”把长尾全部标成 verified。
- 不用 token 消耗量作为成功指标；没有通过门禁的消耗计为沉没成本。
