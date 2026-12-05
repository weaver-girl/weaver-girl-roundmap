import { program } from "../../data/program";

const cadence = [
  {
    when: "每日",
    input: "叶子队列、夜间 CI、burn rate、事故",
    output: "当日可合并叶子、阻塞清单、预算偏差",
    decision: "是否暂停某条流；是否动用储备",
  },
  {
    when: "每周",
    input: "控制任务进度、门禁结果、风险触发",
    output: "周报、下周队列、跨流依赖调整",
    decision: "任务收口或退回；是否需要架构评审",
  },
  {
    when: "每两周",
    input: "工作流 burn、证据完整度、bench 趋势",
    output: "预算重分配建议、质量复盘",
    decision: "降速/加速；是否砍范围",
  },
  {
    when: "每月",
    input: "里程碑退出条件、指标趋势、插件等级变化",
    output: "里程碑评审、对外进展、风险更新",
    decision: "是否推迟门禁；是否调整季度主题",
  },
  {
    when: "每季度",
    input: "季度目标完成度、容量账、下季依赖",
    output: "下季计划、预算包络、ADR 清单",
    decision: "范围取舍；是否启动新工作流",
  },
];

const dod = [
  "验收命令可复制执行，且在干净环境复跑通过。",
  "证据落在 evidence/<task-id>/：日志、报告、截图或 bench 输出。",
  "公开 API 变更附带迁移说明与 japicmp 结果。",
  "新增/修改代码有测试；核心契约行覆盖 ≥ 90%。",
  "性能与内存预算未回归超过 10%，或有 ADR 豁免。",
  "文档、示例与 release note 片段同步更新。",
  "独立 verifier 复跑通过，未由实现者自签。",
];

const streamRules = [
  "一条 agent 流同一时间只领一个叶子；WIP 上限 8，不并行改同一文件。",
  "领取前先读 spec.md 与依赖叶子的 evidence，不凭任务标题开工。",
  "只提交自己 pathspec 内的文件；禁止 git add -A / git commit -a。",
  "遇到阻塞先写 blocker.md 并换下一个叶子，不原地空转。",
  "叶子完成后主动交独立 verifier；verifier 不看实现者结论，只看验收命令。",
  "每完成一个叶子更新 ledger：实际 token、耗时、失败次数、返工原因。",
];

export function OperatingModel() {
  return (
    <div className="program-panel">
      <header className="block-head">
        <h3>运营手册</h3>
        <p>
          100B 不是“把任务丢给 agent 就会发生”。它需要一套可执行的拆解协议、节奏、
          WIP 限制与记账规则；否则 token 会变成没有证据的代码。
        </p>
      </header>

      <section className="program-block" aria-labelledby="protocol-title">
        <header className="block-head">
          <h3 id="protocol-title">任务拆解协议</h3>
          <p>控制任务是计划层，叶子任务才是执行层。每一步都有产物，产物缺失就不进入下一步。</p>
        </header>

        <ol className="protocol">
          {program.tokenModel.decomposition.map((step) => (
            <li key={step.step}>
              <strong>{step.step}</strong>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="program-block" aria-labelledby="cadence-title">
        <header className="block-head">
          <h3 id="cadence-title">节奏与决策</h3>
          <p>节奏的作用是强制暴露偏差：预算、证据、依赖，任何一项偏离都在固定窗口被看见。</p>
        </header>

        <div className="table-scroll">
          <table className="data-table cadence-table">
            <thead>
              <tr>
                <th scope="col">周期</th>
                <th scope="col">输入</th>
                <th scope="col">输出</th>
                <th scope="col">决策</th>
              </tr>
            </thead>
            <tbody>
              {cadence.map((row) => (
                <tr key={row.when}>
                  <th scope="row">{row.when}</th>
                  <td>{row.input}</td>
                  <td>{row.output}</td>
                  <td>{row.decision}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="program-block" aria-labelledby="stream-title">
        <header className="block-head">
          <h3 id="stream-title">agent 流规则</h3>
          <p>并行度是容量，不是混乱的借口。每条流都要能回答：现在在做什么、卡在哪、证据在哪。</p>
        </header>
        <ul className="plain-list stream-rules">
          {streamRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <section className="program-block" aria-labelledby="dod-title">
        <header className="block-head">
          <h3 id="dod-title">完成的定义</h3>
          <p>“写完代码”不是完成。以下任意一项不满足，任务保持 active，不进入 done。</p>
        </header>
        <ul className="dod-list">
          {dod.map((item) => (
            <li key={item}>
              <span aria-hidden="true">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="program-block" aria-labelledby="ledger-title">
        <header className="block-head">
          <h3 id="ledger-title">token 账本字段</h3>
          <p>每个叶子一行，按周汇总到工作流。账本用于重排预算，不用于考核个人。</p>
        </header>
        <div className="ledger">
          <code>leaf_id</code>
          <code>control_task</code>
          <code>stream</code>
          <code>planned_m</code>
          <code>actual_m</code>
          <code>attempts</code>
          <code>evidence_path</code>
          <code>verifier</code>
          <code>rework_reason</code>
        </div>
        <p className="table-note">
          planned_m 来自叶子创建时的估算；actual_m 是模型网关的实测消耗；
          attempts 记录失败重试次数；rework_reason 只允许枚举：规格不清、依赖缺失、测试不足、实现错误、环境问题。
        </p>
      </section>
    </div>
  );
}
