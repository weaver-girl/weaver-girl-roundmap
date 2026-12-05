export type Status = "done" | "partial" | "missing";

export interface Layer {
  id: string;
  name: string;
  score: number;
  status: Status;
  statusLabel: string;
  has: string;
  lacks: string;
}

export interface Gap {
  rank: string;
  title: string;
  verdict: string;
  why: string;
  build: string;
  evidence: { label: string; href: string };
}

export interface FamilyNode {
  name: string;
  role: string;
  detail: string;
}

export interface PhaseItem {
  title: string;
  accept: string;
}

export interface Phase {
  tag: string;
  horizon: string;
  title: string;
  goal: string;
  items: PhaseItem[];
}

export const meta = {
  date: "2026-12-05",
  baseline: "main @ 1827a8c1",
  repo: "https://github.com/weaver-girl/weaver-girl-roundmap",
  site: "https://weaver-girl.github.io/weaver-girl-roundmap/",
};

export const layers: Layer[] = [
  {
    id: "engine",
    name: "引擎",
    score: 85,
    status: "done",
    statusLabel: "已拼齐",
    has: "自研 ASM 引擎已是默认；方法 / 字段 / 构造 / 异常块 / 静态初始化；introduction(mixin)；近 AspectJ 的方法级切词语法；动态 attach/detach、retransform、热重载。",
    lacks: "真·call-site 织入（call() 目前是 execution 别名）；handler() 不匹配 catch 块；构造器 throwable 路径无 exit advice；运行期新增 jar 不重织已加载类。",
  },
  {
    id: "isolation",
    name: "隔离",
    score: 80,
    status: "done",
    statusLabel: "已拼齐",
    has: "每插件独立 PluginClassLoader；agent 自身隔离；lib/ 依赖；capability 标记；卸载回收；isolation-goat 284 例对抗测试。",
    lacks: "只到插件级：没有产品命名空间、跨产品优先级调度、资源配额、以及“产品只能碰自己声明切点”的权限模型。",
  },
  {
    id: "observability",
    name: "观测",
    score: 85,
    status: "done",
    statusLabel: "已拼齐",
    has: "Tracer / W3C / baggage / span links；Prometheus、OTLP、JSON events；拓扑、告警、健康、MDC 日志关联；JMX 与自诊断。",
    lacks: "无持续 profiling；无 fleet 级 agent 自监控聚合；OTel 语义约定尚未完全对齐；无跨产品的统一 finding / 事件模型。",
  },
  {
    id: "primitives",
    name: "产品原语",
    score: 40,
    status: "partial",
    statusLabel: "拼了一半",
    has: "Taint 传播、SQL / 命令 sink、servlet 源捕获、TaintFindings 事件、sanitiser、线程手递。",
    lacks: "无规则 / 源汇注册表与 DSL；finding 无 ruleId / severity / confidence；无 TaintPosition、tag / untag、通用 propagator；无跨服务污点信封。",
  },
  {
    id: "governance",
    name: "管控",
    score: 15,
    status: "missing",
    statusLabel: "基本空白",
    has: "本地 YAML、系统属性、启动参数、动态配置、端点 token、版本检查。",
    lacks: "无远端配置 / 规则下发；无 agent 身份与准入；无舰队清单、灰度、回滚；无控制面鉴权 / RBAC。T/TAF 162 所说的“从云端管控平台读配置”基本空白。",
  },
  {
    id: "delivery",
    name: "交付",
    score: 65,
    status: "partial",
    statusLabel: "拼了一半",
    has: "dist zip、attach-cli、Dockerfile、Helm、Grafana、签名 Release、JitPack。",
    lacks: "Maven Central 未上线；无 SBOM / provenance / 可复现构建；无 curated plugin bundles；端点无 TLS / mTLS / RBAC；无 air-gap 安装包。",
  },
  {
    id: "evidence",
    name: "证据",
    score: 55,
    status: "partial",
    statusLabel: "拼了一半",
    has: "3,849 个测试、质量门禁、JIT 回归探针、JMH、taint bench 2,812 例、isolation-goat。",
    lacks: "126 个插件只有 servlet / springmvc 有 CI 级断言，约 116 个 best-effort；PluginTestHarness.weave() 在 126 个内置插件里用了 0 次；无 testedVersions 元数据。",
  },
  {
    id: "ecosystem",
    name: "生态",
    score: 45,
    status: "partial",
    statusLabel: "拼了一半",
    has: "插件模板仓、官网、docs 齐全、兼容矩阵诚实标注。",
    lacks: "Central 未上线；examples 仓只有 1 个场景；无插件目录 / 市场；模板仍锁 SNAPSHOT；无第三方插件签名 / 信任模型。",
  },
];

export const gaps: Gap[] = [
  {
    rank: "01",
    title: "产品层契约缺失",
    verdict: "最贵的一块",
    why: "底座把规则、源汇、finding、位置整体划给产品，定位上没错；但连数据模型和 SPI 都没划出来，导致每个产品从零造一遍。open-iast 已经自建了 TaintPosition、tag / checker、propagator、Finding、跨服务污点头——这些都是 IAST / RASP / 审计 / 韧性四类产品共用的原语。",
    build: "在 weaver-girl-api 增加 Finding（ruleId / severity / confidence / CWE / fingerprint）、RuleDescriptor（source / sink / propagator / sanitiser + positions）、Source / SinkRegistry、TaintPosition、TaintTag。漏洞目录、严重级策略、阻断策略仍留在产品。",
    evidence: {
      label: "taint-iast-capability-audit.md · open-iast capability-audit.md",
      href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/taint-iast-capability-audit.md",
    },
  },
  {
    rank: "02",
    title: "管控面空白",
    verdict: "从库到平台的分水岭",
    why: "当前只有本地配置。没有远端配置 / 规则下发，就没有“切面管控”的另一半：规则热更新、灰度、回滚、舰队清单、agent 身份与准入都做不了。open-iast 的审计也明确写了“策略下发：DongTai 从服务端拉，我们只读本地 YAML”。",
    build: "定义一份 opt-in 的 control-plane 契约（pull 为主，push 可选）：agent 身份 + 配置 / 规则包 + 版本 / 灰度 + 离线回退。先做参考 server；open-iast-console 可作为第一个消费者，但契约属于底座。",
    evidence: {
      label: "ant-aspect-base-decision.md · open-iast capability-audit.md",
      href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/ant-aspect-base-decision.md",
    },
  },
  {
    rank: "03",
    title: "平行舱只做到插件级",
    verdict: "核心卖点还没闭环",
    why: "标准要的是隔离、可调度、可管控；现在只有“一个类变换失败不拖垮 JVM”和 per-plugin classloader。多产品同 JVM 是这底座的核心卖点，这一层不补，卖点就停在“能装多个 jar”。",
    build: "产品级命名空间；跨产品拦截优先级与冲突策略；每产品资源配额与熔断；每产品 kill switch；以及“产品只能碰自己声明的切点”的权限边界。",
    evidence: {
      label: "plugin-architecture-audit.md · isolation-goat ROADMAP.md",
      href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/plugin-architecture-audit.md",
    },
  },
  {
    rank: "04",
    title: "证据面：126 个插件是数量，不是覆盖",
    verdict: "广度没有变成可信度",
    why: "50–70 行的 stub 插件大量存在（一个类名 + TimingInterceptor），单元测试只断言“注册了什么”。框架升级导致静默失效的风险没有被 CI 接住。",
    build: "插件分三级（verified / community / experimental）；TOP 20 各配一个 smoke 应用，断言 plugin-specific counter；补 testedVersions 元数据；把 PluginTestHarness.weave() 变成内置插件测试的默认路径。",
    evidence: {
      label: "compatibility-matrix.md · maturity-assessment-2026-12-02.md",
      href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/compatibility-matrix.md",
    },
  },
  {
    rank: "05",
    title: "稳定性：JIT 与热加载",
    verdict: "底座级的风险",
    why: "IDOR bench 记录到 C2 编译被织入方法时 SIGSEGV，只能 -XX:TieredStopAtLevel=1 跑；运行期新增 jar 不会重织已加载类；构造器 throwable、new Thread / parallel stream / invokeAll 等线程手递仍有缺口。",
    build: "把“JIT 安全”当成 P0 工程项：最小复现、CI 探针、必要时限制某些织入形态；修 hot-add retransform；把 bytecode verifier 放进 CI。",
    evidence: {
      label: "open-iast-idor-bench README · isolation-goat known defect",
      href: "https://github.com/open-iast/open-iast-idor-bench",
    },
  },
  {
    rank: "06",
    title: "采用面：Central、示例、目录",
    verdict: "第三方进不来",
    why: "底座能力再强，第三方 mvn 拉不到、没有可抄的第二个场景、没有插件目录，就只能是“作者自己的底座”。Central 未上线是当前最大的采用阻断项。",
    build: "Maven Central 上线；examples 仓至少 3 个场景；插件目录；模板改用已发布坐标；版本化文档站。",
    evidence: {
      label: "ROADMAP.md · README status",
      href: "https://github.com/weaver-girl/weaver-girl/blob/main/ROADMAP.md",
    },
  },
];

export const family: { layer: string; accent: string; nodes: FamilyNode[] }[] = [
  {
    layer: "产品层",
    accent: "jade",
    nodes: [
      {
        name: "open-iast-java-agent",
        role: "参考产品",
        detail: "规则 DSL、finding 分级、TaintPosition、propagator、IDOR、triage。",
      },
      {
        name: "open-iast-console",
        role: "后台",
        detail: "ingest API、finding workbench、租户与用户体系。",
      },
    ],
  },
  {
    layer: "证据层",
    accent: "gold",
    nodes: [
      {
        name: "open-iast-taint-bench",
        role: "污点形状",
        detail: "2,812 例；2,606 覆盖，199 gap，7 误报。",
      },
      {
        name: "open-iast-idor-bench",
        role: "IDOR",
        detail: "约 154,600 例，覆盖身份-资源关联。",
      },
      {
        name: "weaver-girl-isolation-goat",
        role: "类加载隔离",
        detail: "284 例、23 组、113,654 条独立污点流。",
      },
    ],
  },
  {
    layer: "生态层",
    accent: "rose",
    nodes: [
      {
        name: "weaver-girl-plugin-template",
        role: "开发者入口",
        detail: "39 个测试、14 个扩展点、端到端可跑。",
      },
      {
        name: "weaver-girl.github.io",
        role: "门户",
        detail: "官网、文档入口、产品叙事。",
      },
    ],
  },
];

export const phases: Phase[] = [
  {
    tag: "P0",
    horizon: "现在 → 1.1",
    title: "把平台的三条腿站稳",
    goal: "产品层契约、管控面、发布与证据，四件事并行；每一件都要有可复跑的验收。",
    items: [
      {
        title: "产品层契约进 api",
        accept: "Finding / RuleDescriptor / TaintPosition / Registry 成为公共契约；open-iast 改为消费底座契约并删掉重复模型。",
      },
      {
        title: "管控面契约 + 参考 server",
        accept: "agent 能从远端拉配置与规则包；断网回退本地；灰度与回滚可演示。",
      },
      {
        title: "JIT 稳定性 + hot-add 重织 + verifier",
        accept: "C2 下不再 SIGSEGV；运行期加 jar 能命中已加载类；CI 有最小复现探针。",
      },
      {
        title: "Central + examples + 插件目录",
        accept: "第三方 mvn 可用；至少 3 个场景可跑；目录可检索。",
      },
    ],
  },
  {
    tag: "P1",
    horizon: "1.x",
    title: "从能跑到敢押",
    goal: "把“多产品同 JVM”和“插件覆盖”从口号变成可验证的合同。",
    items: [
      {
        title: "产品级平行舱",
        accept: "两个产品冲突拦截时有确定策略；单产品可被限流、熔断、下线。",
      },
      {
        title: "证据型插件矩阵",
        accept: "TOP 20 smoke 断言 plugin-specific counter；verified 行 ≥ 20；testedVersions 可查。",
      },
      {
        title: "API 分级与兼容检查扩面",
        accept: "@stable / @experimental / @internal 覆盖公开 API；japicmp 覆盖全部契约模块。",
      },
      {
        title: "供应链与端点安全",
        accept: "SBOM、provenance、可复现构建；端点 TLS / RBAC；curated bundles。",
      },
    ],
  },
  {
    tag: "P2",
    horizon: "2.0",
    title: "平台深度",
    goal: "补齐“别人有、你没有”的平台能力，同时不把底座做成 APM 后端。",
    items: [
      {
        title: "持续 profiling",
        accept: "CPU / allocation / lock 走同一套插件生命周期与导出路径。",
      },
      {
        title: "Native image 与 AOT",
        accept: "明确 native image 能做什么、不能做什么；给出编译期织入路径。",
      },
      {
        title: "OTel semconv 对齐",
        accept: "span / metric 命名对齐语义约定，并保留兼容开关。",
      },
      {
        title: "跨边界污点与完整路径",
        accept: "MQ / 文件跨边界；finding 能展示完整传播路径，而非终态切片。",
      },
      {
        title: "只读管理台",
        accept: "插件 / 钩子 / 健康 / 拓扑 / 配置可查；独立交付，底座不长大 UI。",
      },
    ],
  },
];

export const notDoing = [
  "APM 后端：存储、查询语言、长期保留、托管 SaaS。",
  "捆绑漏洞规则包或认证扫描器；规则属于产品。",
  "替代 OpenTelemetry SDK；只做导出，不重写 API。",
  "带计费或审核流程的插件市场。",
  "把管理 UI 塞进底座；控制台独立交付。",
];

export const evidenceLinks = [
  {
    path: "docs/positioning.md",
    desc: "底座与产品的边界、与 SkyWalking / OTel 的定位差异。",
    href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/positioning.md",
  },
  {
    path: "docs/maturity-assessment-2026-12-02.md",
    desc: "工程底子 8/10、产品成熟度 6.5/10 的分维度评估。",
    href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/maturity-assessment-2026-12-02.md",
  },
  {
    path: "docs/taint-iast-capability-audit.md",
    desc: "污点引擎的已有能力与剩余缺口（规则层、源汇覆盖）。",
    href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/taint-iast-capability-audit.md",
  },
  {
    path: "docs/pointcut-capability-matrix.md",
    desc: "切词语法与 AspectJ 的差异，逐项标注支持与语义。",
    href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/pointcut-capability-matrix.md",
  },
  {
    path: "docs/compatibility-matrix.md",
    desc: "126 个插件里哪些有 CI 证据，哪些只是 best-effort。",
    href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/compatibility-matrix.md",
  },
  {
    path: "docs/plugin-architecture-audit.md",
    desc: "插件边界、类加载、发现与生命周期，以及仍然泄漏的地方。",
    href: "https://github.com/weaver-girl/weaver-girl/blob/main/docs/plugin-architecture-audit.md",
  },
  {
    path: "open-iast / docs/capability-audit.md",
    desc: "参考产品逐切点确认全部基于底座，并给出产品层 gap。",
    href: "https://github.com/open-iast/open-iast-java-agent/blob/main/docs/capability-audit.md",
  },
  {
    path: "open-iast / docs/taint-engine.md",
    desc: "底座 JDK 传播层、产品 propagator、跨服务污点与剩余缺口。",
    href: "https://github.com/open-iast/open-iast-java-agent/blob/main/docs/taint-engine.md",
  },
  {
    path: "weaver-girl-isolation-goat / ROADMAP.md",
    desc: "隔离对抗测试的覆盖范围与已记录的 known defect。",
    href: "https://github.com/weaver-girl/weaver-girl-isolation-goat/blob/main/ROADMAP.md",
  },
  {
    path: "weaver-girl-plugin-template",
    desc: "第三方插件的可执行参考：14 个扩展点、39 个测试。",
    href: "https://github.com/weaver-girl/weaver-girl-plugin-template",
  },
];
