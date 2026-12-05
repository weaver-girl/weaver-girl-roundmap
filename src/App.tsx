import { useEffect, useState } from "react";
import { ExternalIcon, MoonIcon, SunIcon, ThreadMark } from "./components/Icons";
import { WovenHero } from "./components/WovenHero";
import { LayerRow } from "./components/LayerRow";
import { FamilyMap } from "./components/FamilyMap";
import { ProgramSection } from "./components/program/ProgramSection";
import { epicCount, program } from "./data/program";
import { evidenceLinks, gaps, layers, meta, notDoing, phases } from "./content";

const nav = [
  { href: "#verdict", label: "结论" },
  { href: "#layers", label: "八层拼图" },
  { href: "#gaps", label: "六个缺口" },
  { href: "#family", label: "家族" },
  { href: "#roadmap", label: "路线" },
  { href: "#program", label: "执行计划" },
  { href: "#evidence", label: "依据" },
];

type Theme = "dark" | "light";

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const current = document.documentElement.dataset.theme;
    return current === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("wg-theme", theme);
    } catch {
      // A private window or blocked storage cannot persist the choice; the
      // page still renders correctly with the in-memory value.
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#101528" : "#eef0ea");
  }, [theme]);

  // A deep link like /#gaps arrives before React has painted the section, so
  // the browser's own hash scroll finds nothing. Repeat it once mounted.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        跳到正文
      </a>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="织女路线图首页">
          <ThreadMark />
          <span className="brand-name">织女</span>
          <span className="brand-sub">路线图</span>
        </a>

        <nav className="site-nav" aria-label="页面章节">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <button
          className="theme-toggle"
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "切换到浅色" : "切换到深色"}
        >
          {theme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="hero-copy">
            <p className="hero-meta">
              架构评估 · {meta.date} · 基于 {meta.baseline}
            </p>
            <h1>
              把切面底座
              <br />
              织成平台
            </h1>
            <p className="hero-lede">
              引擎已经是一流的切面底座；产品架构缺的不是更多插件，而是三块平台拼图：
              产品层契约、管控面、证据面。下面把这三块展开成 12 个月、100B token 的年度程序。
            </p>

            <dl className="hero-facts">
              <div>
                <dt>12 个月</dt>
                <dd>2026-12 → 2027-11 执行计划</dd>
              </div>
              <div>
                <dt>8 条流</dt>
                <dd>{epicCount} 个 epic / {program.tokenModel.controlTasks} 个控制任务</dd>
              </div>
              <div>
                <dt>100B</dt>
                <dd>token 容量，35% 用于验证</dd>
              </div>
            </dl>

            <div className="hero-actions">
              <a className="hero-link" href="#program">
                直接看年度执行计划
              </a>
              <a className="hero-link hero-link-sub" href="#gaps">
                或先看六个结构性缺口
              </a>
            </div>
          </div>

          <WovenHero />
        </section>

        <section className="section" id="verdict">
          <header className="section-head">
            <h2>结论</h2>
            <p className="deck">
              如果只补一块，补产品层契约；如果能补两块，加管控面；如果能补三块，加证据面。
            </p>
          </header>

          <div className="verdict">
            <blockquote>
              <p>引擎 8 / 10</p>
              <p>产品成熟度 6.5 / 10</p>
            </blockquote>
            <div className="verdict-copy">
              <p>
                按八层拼图看，引擎、隔离、观测已经到 1.0 水准；产品原语、交付、证据、生态拼了一半；
                管控基本空白。补上产品层契约、管控面、证据面这三块，weaver-girl 才从
                “很好的切面库”变成“能承载多个产品、能被第三方押注的切面平台”。
              </p>
              <p>
                边界没有变：凡是每个产品都需要的——拦截、上下文、隔离、导出管线——归底座；
                凡是某个产品才需要的——规则包、严重级、阻断策略、存储——归产品。
                这页讨论的是底座还没划出来的那部分契约，不是让底座去做 IAST。
              </p>
            </div>
          </div>
        </section>

        <section className="section" id="layers">
          <header className="section-head">
            <h2>八层拼图盘点</h2>
            <p className="deck">
              百分比是评估值，不是精确度量。颜色只表示状态，不表示优先级：
              玉色已拼齐，金色拼了一半，绛色基本空白。
            </p>
          </header>

          <div className="legend" aria-label="状态图例">
            <span className="legend-item legend-done">
              <i aria-hidden="true" />
              已拼齐
            </span>
            <span className="legend-item legend-partial">
              <i aria-hidden="true" />
              拼了一半
            </span>
            <span className="legend-item legend-missing">
              <i aria-hidden="true" />
              基本空白
            </span>
          </div>

          <div className="layers">
            {layers.map((layer) => (
              <LayerRow layer={layer} key={layer.id} />
            ))}
          </div>
        </section>

        <section className="section" id="gaps">
          <header className="section-head">
            <h2>六个结构性缺口</h2>
            <p className="deck">
              按“补了能改变性质”排序，不按实现难度排序。每一条都给出为什么重要、要建什么、
              以及可以复跑的评估依据。
            </p>
          </header>

          <div className="gaps">
            {gaps.map((gap) => (
              <article className="gap" key={gap.rank}>
                <div className="gap-rank" aria-hidden="true">
                  {gap.rank}
                </div>
                <div className="gap-body">
                  <div className="gap-title">
                    <h3>{gap.title}</h3>
                    <span className="chip">{gap.verdict}</span>
                  </div>
                  <div className="gap-cols">
                    <div>
                      <p className="mini-label">为什么重要</p>
                      <p>{gap.why}</p>
                    </div>
                    <div className="gap-build">
                      <p className="mini-label">要建什么</p>
                      <p>{gap.build}</p>
                    </div>
                  </div>
                  <a className="evidence" href={gap.evidence.href} target="_blank" rel="noreferrer">
                    {gap.evidence.label}
                    <ExternalIcon />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="family">
          <header className="section-head">
            <h2>家族现状</h2>
            <p className="deck">
              产品半部已经存在，而且不弱；但它做在底座之外，且没有回沉淀。
              底座现在的任务不是再做一遍 IAST，而是把 IAST 验证过的原语收成契约。
            </p>
          </header>

          <FamilyMap />

          <aside className="insight">
            <p className="mini-label">关键判断</p>
            <p>
              open-iast 已经自建了规则 DSL、finding 分级、TaintPosition、tag / checker、
              propagator、跨服务污点。这些不是 IAST 专有，而是四类产品共用的原语。
              第二个产品不该再交一遍“第一个产品税”。
            </p>
          </aside>
        </section>

        <section className="section" id="roadmap">
          <header className="section-head">
            <h2>三阶段路线</h2>
            <p className="deck">
              顺序按依赖关系排：先有契约，才能有第二个产品；先有管控面，才能谈舰队；
              先有证据，第三方才敢把生产押上来。
            </p>
          </header>

          <div className="roadmap">
            {phases.map((phase) => (
              <article className="phase" key={phase.tag}>
                <div className="phase-id">
                  <span className="phase-tag">{phase.tag}</span>
                  <span className="phase-horizon">{phase.horizon}</span>
                </div>
                <div className="phase-body">
                  <h3>{phase.title}</h3>
                  <p className="phase-goal">{phase.goal}</p>
                  <ul>
                    {phase.items.map((item) => (
                      <li key={item.title}>
                        <span className="phase-dot" aria-hidden="true" />
                        <div>
                          <strong>{item.title}</strong>
                          <span>{item.accept}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <ProgramSection />

        <section className="section" id="not-doing">
          <header className="section-head">
            <h2>明确不做</h2>
            <p className="deck">
              这些边界已经在定位文档里写清楚，保持不动。路线图不往这些方向长。
            </p>
          </header>

          <ul className="not-doing">
            {notDoing.map((item) => (
              <li key={item}>
                <span aria-hidden="true">×</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="section" id="evidence">
          <header className="section-head">
            <h2>评估依据</h2>
            <p className="deck">
              每条结论都对应仓库里的文档、测试或 bench。优先读这些原文，而不是这页的转述。
            </p>
          </header>

          <div className="evidence-list">
            {evidenceLinks.map((link) => (
              <a className="evidence-card" href={link.href} target="_blank" rel="noreferrer" key={link.path}>
                <span className="evidence-path">{link.path}</span>
                <span className="evidence-desc">{link.desc}</span>
                <ExternalIcon />
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-mark">
          <ThreadMark />
          <span>织女 · 切面底座补齐路线图</span>
        </div>
        <p>
          {meta.date} · 基于 {meta.baseline}。百分比为评估值；本页是架构评估与路线建议，
          不是排期承诺。
        </p>
        <a href={meta.repo} target="_blank" rel="noreferrer">
          本页仓库
          <ExternalIcon />
        </a>
      </footer>
    </>
  );
}

export default App;
