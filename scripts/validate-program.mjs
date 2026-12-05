#!/usr/bin/env node
/**
 * Structural checks for the planning data. Run from `npm run validate` (and
 * therefore from `npm run build`); failures block the Pages deployment.
 *
 * This is deliberately dependency-free: the data is the product, so it must be
 * checkable without installing the site toolchain.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (name) => JSON.parse(readFileSync(join(root, "src", "data", name), "utf8"));

const program = read("program.json");
const tasks = read("backlog.json");
const errors = [];
const warnings = [];

const fail = (message) => errors.push(message);
const expect = (condition, message) => {
  if (!condition) fail(message);
};

// Tasks
const ids = new Set();
for (const task of tasks) {
  expect(!ids.has(task.id), `duplicate task id: ${task.id}`);
  ids.add(task.id);
  expect(/^[A-H]-\d{3}$/.test(task.id), `bad task id shape: ${task.id}`);
  expect(/^M(?:[1-9]|1[0-2])$/.test(task.month), `bad month on ${task.id}: ${task.month}`);
  expect(["S", "M", "L", "XL"].includes(task.size), `bad size on ${task.id}`);
  expect(["planned", "ready", "active", "done"].includes(task.status), `bad status on ${task.id}`);
  expect(task.leafMin > 0 && task.leafMax >= task.leafMin, `bad leaf range on ${task.id}`);
  expect(task.acceptance.length >= 12, `acceptance too thin on ${task.id}`);
  expect(task.artifact.length > 0, `missing artifact on ${task.id}`);
}

for (const task of tasks) {
  for (const dep of task.dependsOn) {
    expect(ids.has(dep), `missing dependency ${task.id} -> ${dep}`);
    expect(dep !== task.id, `self dependency: ${task.id}`);
  }
}

const wsIds = new Set(program.workstreams.map((ws) => ws.id));
const epicIds = new Set();
const epicTasks = new Set();

for (const ws of program.workstreams) {
  expect(ws.tokenB > 0, `workstream ${ws.id} has no budget`);
  expect(["jade", "gold", "rose"].includes(ws.accent), `bad accent on ${ws.id}`);
  for (const epic of ws.epics) {
    expect(!epicIds.has(epic.id), `duplicate epic id: ${epic.id}`);
    epicIds.add(epic.id);
    expect(epic.tasks.length > 0, `epic ${epic.id} has no tasks`);
    for (const taskId of epic.tasks) {
      const task = tasks.find((item) => item.id === taskId);
      expect(Boolean(task), `epic ${epic.id} references missing task ${taskId}`);
      if (task) {
        expect(task.epic === epic.id, `task ${taskId} is in epic ${task.epic}, not ${epic.id}`);
        expect(task.ws === ws.id, `task ${taskId} is in workstream ${task.ws}, not ${ws.id}`);
      }
      expect(!epicTasks.has(taskId), `task ${taskId} listed in more than one epic`);
      epicTasks.add(taskId);
    }
  }
}

for (const task of tasks) {
  expect(wsIds.has(task.ws), `unknown workstream on ${task.id}: ${task.ws}`);
  expect(epicIds.has(task.epic), `unknown epic on ${task.id}: ${task.epic}`);
  expect(epicTasks.has(task.id), `task ${task.id} is not listed by any epic`);
  if (task.quarter !== quarterOf(task.month)) {
    fail(`quarter mismatch on ${task.id}: ${task.quarter} vs ${quarterOf(task.month)}`);
  }
}

const controlTokenB = tasks.reduce((sum, task) => sum + task.tokenM, 0) / 1000;
const leafMin = tasks.reduce((sum, task) => sum + task.leafMin, 0);
const leafMax = tasks.reduce((sum, task) => sum + task.leafMax, 0);
const budgetSum = program.budget.reduce((sum, row) => sum + row.tokenB, 0);
const splitSum =
  program.tokenModel.controlTokenB + program.tokenModel.leafTokenB + program.tokenModel.reserveB;

expect(tasks.length === program.tokenModel.controlTasks, `control task count mismatch: ${tasks.length}`);
expect(Math.abs(controlTokenB - program.tokenModel.controlTokenB) < 0.01, `control token sum ${controlTokenB}`);
expect(budgetSum === program.tokenModel.totalB, `budget sum ${budgetSum} != ${program.tokenModel.totalB}`);
expect(splitSum === program.tokenModel.totalB, `token split sum ${splitSum} != ${program.tokenModel.totalB}`);
expect(program.tokenModel.leafTokenB + program.tokenModel.controlTokenB + program.tokenModel.reserveB === 100,
  "token model must add up to 100B");
expect(leafMin >= 1000, `leaf min too low: ${leafMin}`);
expect(leafMax >= leafMin, `leaf max ${leafMax} < min ${leafMin}`);

if (!program.tokenModel.leafTasks.includes(leafMin.toLocaleString("en-US"))) {
  fail(`leafTasks text does not mention computed min ${leafMin}`);
}
if (!program.tokenModel.leafTasks.includes(leafMax.toLocaleString("en-US"))) {
  fail(`leafTasks text does not mention computed max ${leafMax}`);
}

if (epicIds.size !== program.workstreams.reduce((sum, ws) => sum + ws.epics.length, 0)) {
  fail("epic count mismatch");
}

for (const milestone of program.milestones) {
  expect(/^M(?:[1-9]|1[0-2])$/.test(milestone.month), `bad milestone month: ${milestone.id}`);
  expect(milestone.exit.length >= 3, `milestone ${milestone.id} needs at least 3 exit checks`);
}

for (const risk of program.risks) {
  expect(["低", "中", "高"].includes(risk.likelihood), `bad likelihood on ${risk.id}`);
  expect(["低", "中", "高"].includes(risk.impact), `bad impact on ${risk.id}`);
}

if (program.workstreams.length !== 8) warnings.push(`expected 8 workstreams, found ${program.workstreams.length}`);

console.log(
  [
    `tasks       ${tasks.length}`,
    `epics       ${epicIds.size}`,
    `workstreams ${program.workstreams.length}`,
    `control     ${controlTokenB.toFixed(2)}B`,
    `leaves      ${leafMin}–${leafMax}`,
    `budget      ${budgetSum}B`,
  ].join(" · "),
);

if (warnings.length) {
  console.log("\nWarnings:");
  for (const warning of warnings) console.log(`  - ${warning}`);
}

if (errors.length) {
  console.error(`\n${errors.length} validation error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log("planning data is consistent");

function quarterOf(month) {
  const index = Number(month.slice(1));
  return `Q${Math.ceil(index / 3)}`;
}
