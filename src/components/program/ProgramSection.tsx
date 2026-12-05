import { useRef, useState } from "react";
import type { ComponentType, KeyboardEvent } from "react";
import { program, epicCount, leafCount } from "../../data/program";
import { ProgramOverview } from "./ProgramOverview";
import { WorkstreamExplorer } from "./WorkstreamExplorer";
import { BacklogTable } from "./BacklogTable";
import { ContractBook } from "./ContractBook";
import { EvidenceGates } from "./EvidenceGates";
import { RiskBudget } from "./RiskBudget";
import { OperatingModel } from "./OperatingModel";

const tabs = [
  { id: "overview", label: "总览", hint: "容量、排期、里程碑" },
  { id: "workstreams", label: "工作流", hint: "8 条流、43 个 epic" },
  { id: "backlog", label: "任务库", hint: `${program.tokenModel.controlTasks} 个控制任务` },
  { id: "contracts", label: "契约", hint: "9 个公开原语" },
  { id: "evidence", label: "证据与门禁", hint: "插件分级、8 道门" },
  { id: "risk", label: "风险与预算", hint: "10 条风险、100B 分配" },
  { id: "operating", label: "运营手册", hint: "拆解、节奏、账本" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const panels: Record<TabId, ComponentType> = {
  overview: ProgramOverview,
  workstreams: WorkstreamExplorer,
  backlog: BacklogTable,
  contracts: ContractBook,
  evidence: EvidenceGates,
  risk: RiskBudget,
  operating: OperatingModel,
};

export function ProgramSection() {
  const [active, setActive] = useState<TabId>("overview");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const Panel = panels[active];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setActive(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="section program-section" id="program">
      <header className="section-head">
        <p className="section-eyebrow">执行计划 · {program.start} → {program.end}</p>
        <h2>十二个月，一百亿</h2>
        <p className="deck">
          把前面的六个缺口展开成 100B token 的年度程序：8 条工作流、{epicCount} 个 epic、
          {program.tokenModel.controlTasks} 个控制任务、
          {leafCount.min.toLocaleString()}–{leafCount.max.toLocaleString()} 个叶子任务。
          每个任务都有验收、产物与预算，每个季度都有硬门禁。
        </p>
      </header>

      <div className="program-meta">
        <span>
          <strong>计划版本</strong> {program.version}
        </span>
        <span>
          <strong>基线</strong> {program.baseline}
        </span>
        <span>
          <strong>容量</strong> {program.tokenModel.totalB}B · {program.tokenModel.avgPerDayM}M/天
        </span>
        <span>
          <strong>里程碑</strong> {program.milestones.length} 个
        </span>
      </div>

      <div className="program-tabs" role="tablist" aria-label="年度计划视图">
        {tabs.map((tab, index) => (
          <button
            className="program-tab"
            type="button"
            role="tab"
            id={`program-tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`program-panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            onClick={() => setActive(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            key={tab.id}
          >
            <span className="tab-label">{tab.label}</span>
            <span className="tab-hint">{tab.hint}</span>
          </button>
        ))}
      </div>

      <div
        className="program-panel-wrap"
        role="tabpanel"
        id={`program-panel-${active}`}
        aria-labelledby={`program-tab-${active}`}
        tabIndex={0}
      >
        <Panel />
      </div>
    </section>
  );
}
