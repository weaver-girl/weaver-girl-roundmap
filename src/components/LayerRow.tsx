import type { Layer } from "../content";

export function LayerRow({ layer }: { layer: Layer }) {
  return (
    <article className={`layer layer--${layer.status}`}>
      <div className="layer-head">
        <span className="thread" aria-hidden="true" />
        <h3>{layer.name}</h3>
        <span className="layer-status">{layer.statusLabel}</span>
      </div>

      <div className="layer-body">
        <div
          className="meter"
          role="progressbar"
          aria-valuenow={layer.score}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${layer.name}完成度`}
        >
          <span style={{ width: `${layer.score}%` }} />
        </div>
        <p>
          <span className="mini-label">已有</span>
          {layer.has}
        </p>
        <p>
          <span className="mini-label">缺口</span>
          {layer.lacks}
        </p>
      </div>

      <div className="layer-score" aria-hidden="true">
        <strong>{layer.score}</strong>
        <span>%</span>
      </div>
    </article>
  );
}
