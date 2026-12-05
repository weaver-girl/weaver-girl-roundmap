import { program } from "../../data/program";

const tierPlan = [
  { tier: "verified", count: 30, note: "有 CI smoke + counter 断言 + testedVersions，可作为生产推荐" },
  { tier: "community", count: 60, note: "有基本测试或社区反馈，不承诺跨版本；问题走 issue" },
  { tier: "experimental", count: 36, note: "仅有织入或人工验证；默认不启用，使用需自担风险" },
];

export function EvidenceGates() {
  return (
    <div className="program-panel">
      <header className="block-head">
        <h3>证据矩阵与质量门禁</h3>
        <p>
          126 个插件是数量，不是覆盖。目标不是“全部 verified”，而是把每一个插件的可信度
          变成可查询的等级与证据，让第三方知道哪些能押生产。
        </p>
      </header>

      <section className="program-block" aria-labelledby="tier-title">
        <header className="block-head">
          <h3 id="tier-title">插件分级目标</h3>
          <p>证据等级由 CI 结果决定，不由作者声明决定。升级需要新证据，降级自动发生。</p>
        </header>

        <div className="tier-bar" aria-hidden="true">
          {tierPlan.map((item) => (
            <span
              className={`tier-seg tier-${item.tier}`}
              style={{ width: `${(item.count / 126) * 100}%` }}
              key={item.tier}
            />
          ))}
        </div>
        <div className="tier-grid">
          {tierPlan.map((item) => (
            <div className="tier-card" key={item.tier}>
              <span className={`chip chip-${item.tier === "verified" ? "jade" : item.tier === "community" ? "gold" : "rose"}`}>
                {item.tier}
              </span>
              <strong>{item.count}</strong>
              <p>{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="program-block" aria-labelledby="evidence-title">
        <header className="block-head">
          <h3 id="evidence-title">证据家族</h3>
          <p>
            先从使用频率最高的家族建立 smoke：HTTP、RPC、SQL、ORM、Redis、MQ。
            每个家族至少一个最小应用，断言插件专属 counter，而不是“注册成功”。
          </p>
        </header>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">家族</th>
                <th scope="col">代表插件</th>
                <th scope="col">现状</th>
                <th scope="col">目标</th>
                <th scope="col">smoke 断言</th>
                <th scope="col">季度</th>
              </tr>
            </thead>
            <tbody>
              {program.evidence.map((row) => (
                <tr key={row.family}>
                  <th scope="row">{row.family}</th>
                  <td className="mono-cell">{row.plugins}</td>
                  <td>
                    <span className={`chip chip-${row.now === "verified" ? "jade" : row.now === "community" ? "gold" : "rose"}`}>
                      {row.now}
                    </span>
                  </td>
                  <td>
                    <span className={`chip chip-${row.target === "verified" ? "jade" : "gold"}`}>{row.target}</span>
                  </td>
                  <td>{row.smoke}</td>
                  <td>{row.quarter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="program-block" aria-labelledby="gates-title">
        <header className="block-head">
          <h3 id="gates-title">八道质量门禁</h3>
          <p>
            门禁不是“建议”，是合并与发布的硬条件。任何一道不通过，任务停在原地，
            不允许用“后面补”换取进度。
          </p>
        </header>

        <div className="gate-grid">
          {program.gates.map((gate) => (
            <article className="gate" key={gate.id}>
              <div className="gate-head">
                <code>{gate.id}</code>
                <h4>{gate.name}</h4>
              </div>
              <p>{gate.check}</p>
              <p className="gate-blocks">阻断：{gate.blocks}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
