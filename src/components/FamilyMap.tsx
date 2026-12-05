import { family } from "../content";

export function FamilyMap() {
  return (
    <div className="family">
      <div className="family-base">
        <div>
          <p className="family-kicker">切面底座</p>
          <h3>weaver-girl</h3>
        </div>
        <p>
          引擎 · 隔离 · 观测 · 污点 · 导出。底座不写规则、不做后端、不带 UI；
          它提供的是所有产品都需要的那一半。
        </p>
      </div>

      <div className="family-columns">
        {family.map((group) => (
          <section className={`family-col family-col--${group.accent}`} key={group.layer}>
            <h4>{group.layer}</h4>
            <div className="family-list">
              {group.nodes.map((node) => (
                <article className="family-node" key={node.name}>
                  <p className="family-role">{node.role}</p>
                  <h5>{node.name}</h5>
                  <p>{node.detail}</p>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
