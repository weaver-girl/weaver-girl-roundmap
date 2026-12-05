const SIZE = 400;
const INSET = 14;
const STEP = 12;
const WARP = Array.from({ length: 31 }, (_, i) => INSET + i * STEP);
const WEFT = Array.from({ length: 31 }, (_, i) => INSET + i * STEP);

function threadClass(i: number): string {
  if (i % 9 === 0) return "thread-gold";
  if (i % 13 === 0) return "thread-jade";
  if (i % 17 === 0) return "thread-rose";
  return "thread-silk";
}

export function WovenHero() {
  return (
    <figure className="loom">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label="经线与纬线交织的织物：经线代表八层能力，纬线代表三阶段路线，彩色线代表已拼、部分、空白三种状态。"
      >
        <rect x="6" y="6" width={SIZE - 12} height={SIZE - 12} rx="4" className="loom-frame" />
        <g className="loom-cloth">
          {WARP.map((x, i) => (
            <line
              key={`w-${x}`}
              x1={x}
              y1={INSET}
              x2={x}
              y2={SIZE - INSET}
              className={`loom-warp ${threadClass(i)}`}
              style={{ animationDelay: `${i * 14}ms` }}
            />
          ))}
          {WEFT.map((y, i) => (
            <line
              key={`f-${y}`}
              x1={INSET}
              y1={y}
              x2={SIZE - INSET}
              y2={y}
              className={`loom-weft-line ${i % 5 === 0 ? "is-heavy" : ""}`}
            />
          ))}
        </g>
        <line
          x1={INSET}
          y1={SIZE / 2}
          x2={SIZE - INSET}
          y2={SIZE / 2}
          className="loom-shuttle-line"
        />
        <g className="loom-shuttle">
          <path d="M382 200 l-13 -6 v12 z" />
        </g>
      </svg>
      <figcaption>
        <span>经线</span> 八层能力
        <i aria-hidden="true" />
        <span>纬线</span> 三阶段路线
      </figcaption>
    </figure>
  );
}
