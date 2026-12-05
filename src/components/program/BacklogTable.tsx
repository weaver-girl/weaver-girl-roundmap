import { useMemo, useState } from "react";
import { program, tasks, workstreamById } from "../../data/program";

type SortKey = "month" | "token" | "id";

export function BacklogTable() {
  const [ws, setWs] = useState("all");
  const [quarter, setQuarter] = useState("all");
  const [size, setSize] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("month");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = tasks.filter((task) => {
      if (ws !== "all" && task.ws !== ws) return false;
      if (quarter !== "all" && task.quarter !== quarter) return false;
      if (size !== "all" && task.size !== size) return false;
      if (!needle) return true;
      return [task.id, task.title, task.acceptance, task.artifact, task.ws]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });

    return rows.sort((a, b) => {
      if (sort === "token") return b.tokenM - a.tokenM || a.id.localeCompare(b.id);
      if (sort === "id") return a.id.localeCompare(b.id);
      const monthDiff = Number(a.month.slice(1)) - Number(b.month.slice(1));
      return monthDiff || a.id.localeCompare(b.id);
    });
  }, [ws, quarter, size, query, sort]);

  const tokenSum = filtered.reduce((sum, task) => sum + task.tokenM, 0);
  const leafMin = filtered.reduce((sum, task) => sum + task.leafMin, 0);
  const leafMax = filtered.reduce((sum, task) => sum + task.leafMax, 0);
  const reset = () => {
    setWs("all");
    setQuarter("all");
    setSize("all");
    setQuery("");
    setSort("month");
  };

  return (
    <div className="program-panel">
      <header className="block-head">
        <h3>任务库 · {tasks.length} 个控制任务</h3>
        <p>
          每个任务对应一个可验收的工程结果，粒度为 1–3 周；叶子任务在执行时展开。
          “预算”是控制包络，不是精确报价；“叶子”是预期拆分数量。依赖只列硬依赖。
        </p>
      </header>

      <div className="backlog-filters">
        <label className="filter-field">
          <span>搜索</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ID、标题、验收、产物"
          />
        </label>
        <label className="filter-field">
          <span>工作流</span>
          <select value={ws} onChange={(event) => setWs(event.target.value)}>
            <option value="all">全部</option>
            {program.workstreams.map((item) => (
              <option value={item.id} key={item.id}>
                {item.code} · {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="filter-field">
          <span>季度</span>
          <select value={quarter} onChange={(event) => setQuarter(event.target.value)}>
            <option value="all">全部</option>
            <option value="Q1">Q1 · 契约与地基</option>
            <option value="Q2">Q2 · 多产品与证据</option>
            <option value="Q3">Q3 · 稳定与交付</option>
            <option value="Q4">Q4 · 生态与 2.0</option>
          </select>
        </label>
        <label className="filter-field">
          <span>规模</span>
          <select value={size} onChange={(event) => setSize(event.target.value)}>
            <option value="all">全部</option>
            <option value="S">S · 20M</option>
            <option value="M">M · 40M</option>
            <option value="L">L · 70M</option>
            <option value="XL">XL · 110M</option>
          </select>
        </label>
        <label className="filter-field">
          <span>排序</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
            <option value="month">按月份</option>
            <option value="token">按预算</option>
            <option value="id">按 ID</option>
          </select>
        </label>
        <button className="filter-reset" type="button" onClick={reset}>
          重置
        </button>
      </div>

      <p className="backlog-count" aria-live="polite">
        显示 {filtered.length} / {tasks.length} 个任务 · 控制预算{" "}
        {(tokenSum / 1000).toFixed(2)}B · 叶子 {leafMin}–{leafMax} 个
      </p>

      {filtered.length === 0 ? (
        <p className="empty-state">没有匹配的任务。放宽筛选或清空搜索词。</p>
      ) : (
        <div className="table-scroll backlog-scroll">
          <table className="data-table backlog-table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">任务 / 产物</th>
                <th scope="col">工作流</th>
                <th scope="col">月</th>
                <th scope="col">规模</th>
                <th scope="col">依赖</th>
                <th scope="col">叶子</th>
                <th scope="col">预算</th>
                <th scope="col">验收</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => {
                const stream = workstreamById.get(task.ws);
                return (
                  <tr key={task.id} id={`task-${task.id}`}>
                    <td>
                      <code className="task-id">{task.id}</code>
                    </td>
                    <td className="task-cell">
                      <span className="task-name">{task.title}</span>
                      <code className="task-artifact">{task.artifact}</code>
                    </td>
                    <td>
                      <span className={`ws-pill ws-${stream?.accent ?? "jade"}`}>
                        {stream?.code} · {stream?.name}
                      </span>
                    </td>
                    <td className="nowrap">{task.month}</td>
                    <td>
                      <span className={`size-chip size-${task.size}`}>{task.size}</span>
                    </td>
                    <td className="deps-cell">
                      {task.dependsOn.length === 0 ? (
                        <span className="muted">—</span>
                      ) : (
                        task.dependsOn.map((dep) => (
                          <code className="dep" key={dep}>
                            {dep}
                          </code>
                        ))
                      )}
                    </td>
                    <td className="nowrap">
                      {task.leafMin}–{task.leafMax}
                    </td>
                    <td className="nowrap token-cell">{task.tokenM}M</td>
                    <td className="accept-cell">
                      <details>
                        <summary>查看</summary>
                        <p>{task.acceptance}</p>
                      </details>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="table-note">
        规模单价：S 20M · M 40M · L 70M · XL 110M。叶子任务单价 48–68M，包含约 35%
        的测试、复现、评审与返工。任务状态目前全部为 planned，领取后改为 ready / active。
      </p>
    </div>
  );
}
