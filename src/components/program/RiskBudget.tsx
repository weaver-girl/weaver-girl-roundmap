import { program } from "../../data/program";

const riskTone = (level: string) => (level === "高" ? "rose" : level === "中" ? "gold" : "jade");

export function RiskBudget() {
  const total = program.budget.reduce((sum, row) => sum + row.tokenB, 0);

  return (
    <div className="program-panel">
      <header className="block-head">
        <h3>风险登记与预算</h3>
        <p>
          风险不是清单装饰：每条都有触发条件、缓解动作和负责工作流。触发条件一到，
          对应工作流当周降速处理，不允许“先做完再说”。
        </p>
      </header>

      <section className="program-block" aria-labelledby="risk-title">
        <header className="block-head">
          <h3 id="risk-title">{program.risks.length} 条主要风险</h3>
          <p>按“一旦发生会不会让季度目标作废”排序，而不是按概率排序。</p>
        </header>

        <div className="risk-list">
          {program.risks.map((risk) => (
            <article className="risk" key={risk.id}>
              <div className="risk-head">
                <code>{risk.id}</code>
                <h4>{risk.title}</h4>
                <span className={`risk-badge tone-${riskTone(risk.likelihood)}`}>
                  概率 {risk.likelihood}
                </span>
                <span className={`risk-badge tone-${riskTone(risk.impact)}`}>
                  影响 {risk.impact}
                </span>
              </div>
              <dl className="risk-body">
                <div>
                  <dt>触发</dt>
                  <dd>{risk.trigger}</dd>
                </div>
                <div>
                  <dt>缓解</dt>
                  <dd>{risk.mitigation}</dd>
                </div>
                <div>
                  <dt>负责</dt>
                  <dd>{risk.owner}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="program-block" aria-labelledby="budget-title">
        <header className="block-head">
          <h3 id="budget-title">预算分配 · {total}B</h3>
          <p>
            每个工作流的预算是“上限包络”，不是年度必须花完的额度。季度重规划可以迁移预算，
            但不能突破 100B 总容量与 5B 储备下限。
          </p>
        </header>

        <div className="budget-list">
          {program.budget.map((row) => (
            <div className="budget-row" key={row.id}>
              <div className="budget-label">
                <code>{row.id}</code>
                <span>{row.name}</span>
              </div>
              <div className="budget-track">
                <div
                  className={`budget-fill budget-${row.id === "P" ? "reserve" : "stream"}`}
                  style={{ width: `${row.tokenB}%` }}
                  role="img"
                  aria-label={`${row.name} ${row.tokenB}B，占 ${row.share}%`}
                />
              </div>
              <span className="budget-value">{row.tokenB}B</span>
              <p className="budget-why">{row.rationale}</p>
            </div>
          ))}
        </div>

        <div className="budget-total">
          <span>合计</span>
          <strong>{total}B</strong>
          <span>100%</span>
        </div>
      </section>

      <section className="program-block" aria-labelledby="discipline-title">
        <header className="block-head">
          <h3 id="discipline-title">预算纪律</h3>
        </header>
        <ul className="plain-list discipline-list">
          <li>每个叶子任务结束必须回报实际 token；没有账目的叶子视为未完成。</li>
          <li>工作流连续两周 burn 超过计划 120%，强制降速复盘，不允许“先冲完再补证据”。</li>
          <li>5B 储备只能用于 P0 事故、跨流返工和季度重规划，不能摊进日常任务。</li>
          <li>验证预算不得低于 35%；低于这条线时，优先砍功能，不砍测试与复现。</li>
          <li>季度末按证据而不是按代码行数结算；未过门禁的产出不计入完成度。</li>
        </ul>
      </section>
    </div>
  );
}
