import { useState } from "react";
import { contracts, statusLabel } from "../../data/contracts";
import type { ContractEntry } from "../../data/contracts";

function CopyButton({ code, name }: { code: string; name: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }

    // The clipboard API is unavailable on plain http and in some embedded
    // browsers; fall back to the selection-based path so the button still works.
    if (!copied) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    setState(copied ? "copied" : "failed");
    window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button className="copy-button" type="button" onClick={copy} aria-label={`复制 ${name} 示例代码`}>
      {state === "idle" ? "复制" : state === "copied" ? "已复制" : "复制失败"}
      <span className="visually-hidden" role="status">
        {state === "copied" ? "已复制到剪贴板" : ""}
      </span>
    </button>
  );
}

function ContractCard({ entry, index }: { entry: ContractEntry; index: number }) {
  return (
    <details className="contract-card" open={index === 0}>
      <summary className="contract-summary">
        <span className="contract-id">{entry.id}</span>
        <span className="contract-name">{entry.name}</span>
        <span className="contract-module">{entry.module}</span>
        <span className={`chip contract-status status-${entry.status}`}>
          {statusLabel[entry.status].split(" · ")[0]}
        </span>
      </summary>
      <div className="contract-body">
        <p className="contract-summary-text">{entry.summary}</p>
        <div className="code-wrap">
          <div className="code-bar">
            <span>{statusLabel[entry.status]}</span>
            <CopyButton code={entry.code} name={entry.name} />
          </div>
          <pre className="code-block">
            <code>{entry.code}</code>
          </pre>
        </div>
        <div className="contract-notes">
          <p className="mini-label">设计约束</p>
          <ul className="plain-list">
            {entry.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}

export function ContractBook() {
  return (
    <div className="program-panel">
      <header className="block-head">
        <h3>契约草案 · {contracts.length} 个公开原语</h3>
        <p>
          这些不是最终代码，而是 api 2.0 的评审基线：形状、生命周期、线程模型与兼容策略先定下来，
          实现再按 TCK 收口。Java 8 语法，不依赖第三方类型。
        </p>
      </header>

      <div className="contract-legend">
        <span>
          <i className="dot dot-jade" aria-hidden="true" />
          Stable：冻结后只增不改，破坏性变更走 major
        </span>
        <span>
          <i className="dot dot-gold" aria-hidden="true" />
          Experimental：一个 minor 内可改，需迁移说明
        </span>
        <span>
          <i className="dot dot-rose" aria-hidden="true" />
          Draft：评审中，不承诺兼容
        </span>
      </div>

      <div className="contract-list">
        {contracts.map((entry, index) => (
          <ContractCard entry={entry} index={index} key={entry.id} />
        ))}
      </div>

      <aside className="insight">
        <p className="mini-label">为什么先写契约再写实现</p>
        <p>
          产品层契约是复用杠杆：open-iast 已经验证过这些模型的形状，第二产品不该再交一遍。
          先冻结接口，再用 TCK 保证实现可替换；否则每个产品都会长出自己的 Finding 和 TaintPosition，
          管控面与 bench 就永远对不齐。
        </p>
      </aside>
    </div>
  );
}
