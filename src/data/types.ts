export interface Epic {
  id: string;
  title: string;
  quarter: string;
  outcome: string;
  tasks: string[];
}

export interface Workstream {
  id: string;
  code: string;
  name: string;
  short: string;
  accent: "jade" | "gold" | "rose";
  mission: string;
  gapRefs: string[];
  quarters: string[];
  tokenB: number;
  share: number;
  outcomes: string[];
  exitCriteria: string[];
  dependencies: string[];
  metrics: string[];
  epics: Epic[];
}

export interface Milestone {
  id: string;
  month: string;
  date: string;
  name: string;
  release: string;
  exit: string[];
}

export interface Quarter {
  id: string;
  months: string;
  theme: string;
  focus: string;
}

export interface BudgetRow {
  id: string;
  name: string;
  tokenB: number;
  share: number;
  rationale: string;
}

export interface Risk {
  id: string;
  title: string;
  likelihood: "低" | "中" | "高";
  impact: "低" | "中" | "高";
  trigger: string;
  mitigation: string;
  owner: string;
}

export interface Metric {
  name: string;
  baseline: string;
  target: string;
  quarter: string;
  kind: "领先" | "滞后";
}

export interface Gate {
  id: string;
  name: string;
  check: string;
  blocks: string;
}

export interface EvidenceFamily {
  family: string;
  plugins: string;
  now: string;
  target: string;
  smoke: string;
  quarter: string;
}

export interface TokenModel {
  totalB: number;
  days: number;
  avgPerDayM: number;
  peakPerDayM: number;
  streams: string;
  controlTasks: number;
  controlTokenB: number;
  leafTasks: string;
  leafTokenB: number;
  avgLeafTokenM: string;
  verificationShare: string;
  reserveB: number;
  assumptions: string[];
  decomposition: { step: string; detail: string }[];
}

export interface Program {
  version: string;
  start: string;
  end: string;
  baseline: string;
  tokenModel: TokenModel;
  quarters: Quarter[];
  workstreams: Workstream[];
  milestones: Milestone[];
  budget: BudgetRow[];
  risks: Risk[];
  metrics: Metric[];
  gates: Gate[];
  evidence: EvidenceFamily[];
}

export interface Task {
  id: string;
  ws: string;
  epic: string;
  quarter: string;
  month: string;
  title: string;
  size: "S" | "M" | "L" | "XL";
  dependsOn: string[];
  acceptance: string;
  artifact: string;
  leafMin: number;
  leafMax: number;
  tokenM: number;
  status: "planned" | "ready" | "active" | "done";
}
