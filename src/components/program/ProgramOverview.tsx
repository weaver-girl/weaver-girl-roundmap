import { program, tasks, months, tasksInMonth, tokensInMonth, controlTokenB, leafCount, epicCount } from "../../data/program";

const meta = program.tokenModel;
const avgControlM = Math.round((controlTokenB * 1000) / meta.controlTasks);

export function ProgramOverview() {
  return (
    <div className="program-panel">
      <div className="program-stats">
        <div className="program-stat program-stat-wide">
          <span className="stat-value">{meta.totalB}B</span>
          <span className="stat-label">12 个月 token 容量上限</span>
          <span className="stat-note">不是必须烧完的指标；未过门禁的消耗计为沉没成本</span>
        </div>
        <div className="program-stat">
          <span className="stat-value">{meta.avgPerDayM}M</span>
          <span className="stat-label">日均容量</span>
        </div>
        <div className="program-stat">
          <span className="stat-value">{meta.peakPerDayM}M</span>
          <span className="stat-label">峰值日</span>
        </div>
        <div className="program-stat">
          <span className="stat-value">{program.workstreams.length}</span>
          <span className="stat-label">工作流</span>
        </div>
        <div className="program-stat">
          <span className="stat-value">{epicCount}</span>
          <span className="stat-label">Epic</span>
        </div>
        <div className="program-stat">
          <span className="stat-value">{meta.controlTasks}</span>
          <span className="stat-label">控制任务</span>
        </div>
        <div className="program-stat">
          <span className="stat-value">
            {leafCount.min.toLocaleString()}–{leafCount.max.toLocaleString()}
          </span>
          <span className="stat-label">叶子任务</span>
        </div>
      </div>

      <section className="program-block" aria-labelledby="token-math">
        <header className="block-head">
          <h3 id="token-math">100B 的算术</h3>
          <p>
            控制任务只占 6%；真正的容量在叶子任务。每个叶子都要有验收命令、证据目录和独立复跑，
            否则不进入队列。
          </p>
        </header>

        <div className="token-split" aria-label="token 预算构成">
          <div className="token-split-bar" aria-hidden="true">
            <span className="split-control" style={{ width: `${meta.controlTokenB}%` }} />
            <span className="split-leaf" style={{ width: `${meta.leafTokenB}%` }} />
            <span className="split-reserve" style={{ width: `${meta.reserveB}%` }} />
          </div>
          <ul className="token-split-legend">
            <li>
              <i className="dot dot-control" aria-hidden="true" />
              控制层 {meta.controlTokenB}B · {meta.controlTasks} 个任务 × 平均 {avgControlM}M
            </li>
            <li>
              <i className="dot dot-leaf" aria-hidden="true" />
              叶任务 {meta.leafTokenB}B · {meta.leafTasks} × {meta.avgLeafTokenM}
            </li>
            <li>
              <i className="dot dot-reserve" aria-hidden="true" />
              储备 {meta.reserveB}B · 返工、事故、季度重规划
            </li>
          </ul>
        </div>

        <div className="math-table-wrap">
          <table className="data-table math-table">
            <thead>
              <tr>
                <th scope="col">层</th>
                <th scope="col">规模</th>
                <th scope="col">单价</th>
                <th scope="col">小计</th>
                <th scope="col">占比</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">控制任务</th>
                <td>{meta.controlTasks} 个</td>
                <td>20 / 40 / 70 / 110M</td>
                <td>{controlTokenB.toFixed(2)}B</td>
                <td>{meta.controlTokenB.toFixed(1)}%</td>
              </tr>
              <tr>
                <th scope="row">叶子任务</th>
                <td>
                  {leafCount.min.toLocaleString()}–{leafCount.max.toLocaleString()} 个
                </td>
                <td>{meta.avgLeafTokenM.replace(" / 叶子", "")}</td>
                <td>{meta.leafTokenB.toFixed(2)}B</td>
                <td>{meta.leafTokenB.toFixed(1)}%</td>
              </tr>
              <tr>
                <th scope="row">评审与返工储备</th>
                <td>跨工作流</td>
                <td>按需</td>
                <td>5B</td>
                <td>5.0%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ul className="assumption-list">
          {meta.assumptions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="program-block" aria-labelledby="timeline-title">
        <header className="block-head">
          <h3 id="timeline-title">12 个月排期</h3>
          <p>
            横轴是月份，不是承诺日期。每个季度有主题，每个门禁有可勾选的退出条件；
            任务月是“最晚开始月”，不是“必须在该月完成”。
          </p>
        </header>

        <div className="quarter-grid">
          {program.quarters.map((quarter) => {
            const quarterTasks = tasks.filter((task) => task.quarter === quarter.id);
            const quarterTokens = quarterTasks.reduce((sum, task) => sum + task.tokenM, 0);
            return (
              <article className="quarter-card" key={quarter.id}>
                <div className="quarter-head">
                  <span className="quarter-id">{quarter.id}</span>
                  <span className="quarter-months">{quarter.months}</span>
                </div>
                <h4>{quarter.theme}</h4>
                <p>{quarter.focus}</p>
                <div className="quarter-stats">
                  <span>{quarterTasks.length} 个任务</span>
                  <span>{(quarterTokens / 1000).toFixed(2)}B 控制预算</span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="timeline-scroll">
          <div className="timeline" role="table" aria-label="12 个月任务与里程碑">
            <div className="timeline-quarters" role="row">
              {program.quarters.map((quarter) => (
                <div className="timeline-quarter" role="columnheader" key={quarter.id}>
                  <strong>{quarter.id}</strong>
                  <span>{quarter.theme}</span>
                </div>
              ))}
            </div>
            <div className="timeline-months" role="row">
              {months.map((month) => {
                const monthTasks = tasksInMonth(month);
                const milestones = program.milestones.filter((item) => item.month === month);
                return (
                  <div className="timeline-month" role="cell" key={month}>
                    <span className="tm-label">{month}</span>
                    <span className="tm-count">{monthTasks.length} 任务</span>
                    <span className="tm-tokens">{tokensInMonth(month)}M</span>
                    {milestones.map((item) => (
                      <span className="tm-milestone" key={item.id} title={`${item.name} · ${item.release}`}>
                        {item.id}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="milestone-grid">
          {program.milestones.map((milestone) => (
            <article className="milestone" key={milestone.id}>
              <div className="milestone-head">
                <span className="milestone-id">{milestone.id}</span>
                <span className="milestone-date">{milestone.date}</span>
              </div>
              <h4>{milestone.name}</h4>
              <p className="milestone-release">{milestone.release}</p>
              <ul>
                {milestone.exit.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="program-block" aria-labelledby="metrics-title">
        <header className="block-head">
          <h3 id="metrics-title">成功度量</h3>
          <p>
            领先指标看投入是否在轨，滞后指标看结果是否发生。每条都能从仓库、CI 或控制面直接取数，
            不靠汇报口径。
          </p>
        </header>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">指标</th>
                <th scope="col">基线</th>
                <th scope="col">目标</th>
                <th scope="col">检查点</th>
                <th scope="col">类型</th>
              </tr>
            </thead>
            <tbody>
              {program.metrics.map((metric) => (
                <tr key={metric.name}>
                  <th scope="row">{metric.name}</th>
                  <td>{metric.baseline}</td>
                  <td className="metric-target">{metric.target}</td>
                  <td>{metric.quarter}</td>
                  <td>
                    <span className={`chip chip-${metric.kind === "领先" ? "jade" : "gold"}`}>{metric.kind}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
