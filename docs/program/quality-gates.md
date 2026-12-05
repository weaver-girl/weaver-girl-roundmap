# 质量门禁与证据

## 1. 八道门禁

| 门禁 | 检查 | 阻断 |
| --- | --- | --- |
| G-COMPILE | 全模块 compile + javadoc，警告视为错误 | 任何 PR |
| G-UNIT | 新增/修改代码行覆盖 ≥ 80%，核心契约 ≥ 90% | 任何 PR |
| G-INTEG | 受影响插件的 smoke 与 bench 通过 | 插件/引擎变更 |
| G-BENCH | JMH 开销与内存预算不回归超过 10% | 引擎/核心路径变更 |
| G-COMPAT | japicmp 无未声明的破坏性变更 | api 模块 |
| G-SEC | 依赖扫描、签名、SBOM、端点鉴权通过 | release |
| G-DOCS | 变更附带用户文档与迁移说明 | 公开 API/release |
| G-EVIDENCE | acceptance 命令与证据目录齐全，verifier 复跑通过 | 控制任务收口 |

门禁不是建议。任何一道不通过，任务停在原地；不允许用“后面补”换进度。

## 2. 完成的定义

任意一项不满足，任务保持 `active`：

- [ ] 验收命令可复制执行，且在干净环境复跑通过。
- [ ] 证据在 `evidence/<task-id>/`：日志、报告、截图或 bench 输出。
- [ ] 公开 API 变更附迁移说明与 japicmp 结果。
- [ ] 新增/修改代码有测试；核心契约行覆盖 ≥ 90%。
- [ ] 性能与内存预算未回归超过 10%，或有 ADR 豁免。
- [ ] 文档、示例与 release note 片段同步更新。
- [ ] 独立 verifier 复跑通过，未由实现者自签。

## 3. 证据布局

```
evidence/
  A-102/
    summary.md
    leaves/
      A-102-L1/
        command.txt
        output.log
        junit.xml
  D-108/
    smoke/
      spring-boot-3.2/
      dubbo-3.2/
    matrix.md
```

规则：

- 一个叶子一个目录；命令、输出、报告同名配对。
- 证据必须能从仓库或 CI artifact 直接访问，不接受“本地跑过”的口头证据。
- 失败证据同样保留；删除失败记录视为伪造。
- 大文件（heap dump、视频）存对象存储，仓库内放校验和与链接。

## 4. 插件分级

| 等级 | 准入 | 维护承诺 |
| --- | --- | --- |
| verified | CI smoke + 插件专属 counter 断言 + testedVersions | 跨版本回归，失效必须修复或降级 |
| community | 有基本测试或社区反馈，无框架级断言 | 问题走 issue，不承诺版本范围 |
| experimental | 仅织入或人工验证 | 默认不启用，使用自担风险 |

目标结构：30 verified / 60 community / 36 experimental = 126。`verified` 只给 TOP 30，不按“作者觉得重要”分配。

升级需要新证据；连续两个版本 smoke 失败自动降级，并开 issue。

## 5. 发布通道

| 通道 | 触发 | 门禁 | 产物 |
| --- | --- | --- | --- |
| nightly | 每日定时 | 编译、单测、受影响 smoke | 快照、兼容矩阵、bench 趋势 |
| rc | 里程碑前两周 | 全部 8 道门禁 | rc 包、SBOM、provenance、迁移说明 |
| GA | 里程碑 | rc  soak ≥ 7 天、无 P0/P1 | Central 发布、release note、回滚演练记录 |

发布前必须演练回滚；没有回滚记录的 GA 不算完成。

## 6. 失败处理

- 门禁失败：任务回 `active`，记录失败命令与日志；不允许改门禁绕过。
- 夜间失败：当天建 issue，指派工作流 owner；连续两天失败升级为风险。
- 兼容性失败：先降级插件等级，再修；不允许静默删除失败用例。
- 安全失败：立即停止发布，评估影响范围，必要时撤包。

## 7. 证据与指标的关系

指标只从证据取数：

- verified 插件数 ← 兼容矩阵里的 CI 链接。
- TCK 用例数 ← TCK 报告。
- 可控 agent 数 ← 舰队演示的清单与心跳。
- 运行时开销 ← JMH 报告。
- 72h soak ← soak 日志与崩溃计数。

没有证据的指标按 0 计，不按“预计完成”计。
