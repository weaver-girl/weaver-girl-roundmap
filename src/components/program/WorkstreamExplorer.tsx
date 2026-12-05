import type { Workstream } from "../../data/types";
import { program, taskById, workstreamTasks } from "../../data/program";

function WorkstreamCard({ ws, index }: { ws: Workstream; index: number }) {
  const wsTasks = workstreamTasks(ws);
  const done = wsTasks.filter((task) => task.status === "done").length;

  return (
    <details className="ws-card" open={index === 0}>
      <summary className="ws-summary">
        <span className={`ws-code ws-${ws.accent}`}>{ws.code}</span>
        <span className="ws-heading">
          <span className="ws-name">{ws.name}</span>
          <span className="ws-short">{ws.short}</span>
        </span>
        <span className="ws-meta">
          <strong>{ws.tokenB}B</strong>
          <span>{ws.epics.length} 个 epic</span>
          <span>{wsTasks.length} 个控制任务</span>
          <span>{done} / {wsTasks.length} 完成</span>
        </span>
      </summary>

      <div className="ws-body">
        <p className="ws-mission">{ws.mission}</p>

        <div className="ws-columns">
          <div>
            <p className="mini-label">季度</p>
            <p className="ws-inline">{ws.quarters.join(" · ")}</p>
            <p className="mini-label">预算</p>
            <p className="ws-inline">
              {ws.tokenB}B · 占总量 {ws.share}%
            </p>
            <p className="mini-label">依赖</p>
            <p className="ws-inline">{ws.dependencies.join(" · ")}</p>
            <p className="mini-label">对应缺口</p>
            <p className="ws-inline">
              {ws.gapRefs.map((gap) => (
                <span className="chip chip-ghost" key={gap}>
                  {gap}
                </span>
              ))}
            </p>
          </div>
          <div>
            <p className="mini-label">要拿到的结果</p>
            <ul className="plain-list">
              {ws.outcomes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mini-label">退出条件</p>
            <ul className="plain-list">
              {ws.exitCriteria.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="ws-metrics">
          <p className="mini-label">工作流度量</p>
          <div className="ws-metric-list">
            {ws.metrics.map((metric) => (
              <span className="ws-metric" key={metric}>
                {metric}
              </span>
            ))}
          </div>
        </div>

        <div className="epic-list">
          {ws.epics.map((epic) => (
            <article className="epic" key={epic.id}>
              <div className="epic-head">
                <code>{epic.id}</code>
                <h4>{epic.title}</h4>
                <span className="epic-quarter">{epic.quarter}</span>
              </div>
              <p className="epic-outcome">{epic.outcome}</p>
              <ul className="epic-tasks">
                {epic.tasks.map((taskId) => {
                  const task = taskById.get(taskId);
                  return (
                    <li key={taskId}>
                      <code>{taskId}</code>
                      <span>{task?.title ?? "未登记"}</span>
                      <em>{task?.month ?? ""}</em>
                      <span className="epic-task-size">{task?.size ?? ""}</span>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </details>
  );
}

export function WorkstreamExplorer() {
  return (
    <div className="program-panel">
      <header className="block-head">
        <h3>八条工作流</h3>
        <p>
          工作流按“能独立收口”划分，不按团队划分。每条流有自己的预算、退出条件与度量；
          跨流依赖写在卡片里，季度评审时按依赖重排。
        </p>
      </header>

      <div className="ws-legend">
        <span>
          <i className="dot dot-jade" aria-hidden="true" />
          A / D / G 契约与证据
        </span>
        <span>
          <i className="dot dot-gold" aria-hidden="true" />
          B / E / H 平台与验证
        </span>
        <span>
          <i className="dot dot-rose" aria-hidden="true" />
          C / F 隔离与交付
        </span>
      </div>

      <div className="ws-list">
        {program.workstreams.map((ws, index) => (
          <WorkstreamCard ws={ws} index={index} key={ws.id} />
        ))}
      </div>

      <aside className="insight">
        <p className="mini-label">预算分配原则</p>
        <p>
          插件覆盖拿 19B，是长尾最贵的一块；管控面 15B，是“从库到平台”的分水岭；
          契约只拿 13B，因为它靠复用放大，不靠堆量。参考验证 8B 是硬约束：
          没有真实消费者跑通，契约不算完成。
        </p>
      </aside>
    </div>
  );
}
