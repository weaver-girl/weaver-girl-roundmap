import rawProgram from "./program.json";
import rawTasks from "./backlog.json";
import type { Program, Task, Workstream } from "./types";

/**
 * JSON modules widen every string to `string`, so the literal unions in
 * types.ts cannot be checked directly. The data is validated by
 * scripts/validate-program.mjs in CI; here we only need the shape.
 */
export const program = rawProgram as unknown as Program;
export const tasks = rawTasks as unknown as Task[];

export const taskById = new Map(tasks.map((task) => [task.id, task]));
export const workstreamById = new Map(program.workstreams.map((ws) => [ws.id, ws]));

export const tasksByWorkstream = new Map<string, Task[]>(
  program.workstreams.map((ws) => [ws.id, tasks.filter((task) => task.ws === ws.id)]),
);

export const months = Array.from({ length: 12 }, (_, index) => `M${index + 1}`);

export const monthLabel = (month: string) => {
  const index = Number(month.replace("M", ""));
  return `第 ${index} 月`;
};

export const monthOfMilestone = (month: string) => month.replace("M", "");

export const quarterOfMonth: Record<string, string> = {
  M1: "Q1",
  M2: "Q1",
  M3: "Q1",
  M4: "Q2",
  M5: "Q2",
  M6: "Q2",
  M7: "Q3",
  M8: "Q3",
  M9: "Q3",
  M10: "Q4",
  M11: "Q4",
  M12: "Q4",
};

export const quarterNames: Record<string, string> = {
  Q1: "契约与地基",
  Q2: "多产品与证据",
  Q3: "稳定与交付",
  Q4: "生态与 2.0",
};

export const tasksInMonth = (month: string) => tasks.filter((task) => task.month === month);

export const tokensInMonth = (month: string) =>
  tasksInMonth(month).reduce((sum, task) => sum + task.tokenM, 0);

export const epicCount = program.workstreams.reduce(
  (sum, ws) => sum + ws.epics.length,
  0,
);

export const controlTokenB = tasks.reduce((sum, task) => sum + task.tokenM, 0) / 1000;

export const leafCount = tasks.reduce(
  (acc, task) => ({ min: acc.min + task.leafMin, max: acc.max + task.leafMax }),
  { min: 0, max: 0 },
);

export const workstreamTasks = (ws: Workstream) => tasksByWorkstream.get(ws.id) ?? [];

export const wsTaskTokenB = (ws: Workstream) =>
  workstreamTasks(ws).reduce((sum, task) => sum + task.tokenM, 0) / 1000;

export const wsEpicTaskIds = (ws: Workstream) => new Set(ws.epics.flatMap((epic) => epic.tasks));

export const statusOrder: Task["status"][] = ["planned", "ready", "active", "done"];

export const sizeTokenEnv: Record<Task["size"], string> = {
  S: "20M",
  M: "40M",
  L: "70M",
  XL: "110M",
};

export const gateById = new Map(program.gates.map((gate) => [gate.id, gate]));
