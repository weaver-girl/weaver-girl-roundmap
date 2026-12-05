export type ContractStatus = "stable" | "experimental" | "draft";

export interface ContractEntry {
  id: string;
  name: string;
  module: string;
  status: ContractStatus;
  summary: string;
  code: string;
  notes: string[];
}

export const statusLabel: Record<ContractStatus, string> = {
  stable: "Stable · 冻结后只增不改",
  experimental: "Experimental · 一个 minor 内可改",
  draft: "Draft · 评审中",
};

export const contracts: ContractEntry[] = [
  {
    id: "C-FINDING",
    name: "Finding",
    module: "weaver-girl-api · finding",
    status: "stable",
    summary:
      "所有产品共用的发现模型。底座只定义形状与生命周期，漏洞目录、严重级策略、阻断动作留在产品侧。",
    code: `package com.weavergirl.api.finding;

/**
 * 一次检测的结论。不可变，可安全跨线程与跨产品传递。
 * 位置信息由 TaintPosition 表达；产品可附加自己的 payload。
 */
@Stable(since = "2.0")
public interface Finding {
    String ruleId();                 // 全局唯一，建议 "product.rule"
    Severity severity();             // INFO | LOW | MEDIUM | HIGH | CRITICAL
    Confidence confidence();         // LOW | MEDIUM | HIGH
    String fingerprint();            // 跨版本稳定，用于去重与基线
    TaintPosition position();        // 触发点，可为空
    List<PathSegment> path();        // 传播路径，最多 64 段
    String cwe();                    // 可空，如 "CWE-89"
    Map<String, String> attributes();// 产品自定义，底座不解释
    Instant observedAt();
}

@Stable(since = "2.0")
public interface FindingSink {
    /** 必须非阻塞；实现方自行排队与丢弃。 */
    void accept(Finding finding);
    default void flush(Duration timeout) { }
}`,
    notes: [
      "SinkObserver 旧接口保留一个 minor，用适配器桥到 FindingSink。",
      "fingerprint 算法写进契约文档，由产品提供 salt，避免跨租户碰撞。",
      "path 有硬上限，防止攻击流量把内存打爆。",
    ],
  },
  {
    id: "C-RULE",
    name: "RuleDescriptor",
    module: "weaver-girl-api · rule",
    status: "stable",
    summary:
      "规则不再是产品私有的 DSL。底座给出声明式描述：匹配什么、槽位是什么、需要哪些能力。",
    code: `package com.weavergirl.api.rule;

@Stable(since = "2.0")
public final class RuleDescriptor {
    private final String ruleId;
    private final String version;          // 语义化版本
    private final Set<Capability> needs;   // HOOK | TAINT | HTTP | SQL | ...
    private final List<Slot> slots;        // SOURCE | SINK | PROPAGATOR | SANITIZER
    private final MatchSpec match;         // 类/方法/注解/签名
    private final Map<String, String> options;

    public static Builder builder(String ruleId) { ... }
    // 构造期校验：slots 非空、match 可编译、options 有 schema
}

public enum Slot { SOURCE, SINK, PROPAGATOR, SANITIZER }

@Stable(since = "2.0")
public interface RuleRegistry {
    Registration register(RuleDescriptor rule);
    Optional<RuleDescriptor> find(String ruleId);
    List<RuleDescriptor> bySlot(Slot slot);
    void unregister(String ruleId);
}`,
    notes: [
      "RuleDescriptor 只描述，不执行；执行由产品的 interceptor 完成。",
      "options 必须带 JSON Schema，控制面才能校验签名后的规则包。",
      "注册是幂等的；重复 ruleId + 不同内容视为冲突。",
    ],
  },
  {
    id: "C-REGISTRY",
    name: "Source / Sink Registry",
    module: "weaver-girl-api · registry",
    status: "experimental",
    summary:
      "源汇注册表把“哪里进污点、哪里是危险操作”从插件代码里抽出来，让规则、测试与控制面共享同一份事实。",
    code: `package com.weavergirl.api.registry;

@Experimental(since = "2.0")
public interface SourceRegistry {
    void register(SourceSpec spec);
    List<SourceSpec> sourcesFor(String className, String methodName);
    /** 供测试与控制面读取，不可变快照。 */
    Snapshot snapshot();
}

@Experimental(since = "2.0")
public interface SinkRegistry {
    void register(SinkSpec spec);
    List<SinkSpec> sinksFor(String className, String methodName);
    Snapshot snapshot();
}

public interface SourceSpec {
    String id();
    String className();
    String methodName();
    int taintedArgument();   // -1 表示返回值污染
    TaintKind kind();        // HTTP | RPC | MQ | FILE | ENV
}

public interface SinkSpec {
    String id();
    String className();
    String methodName();
    int[] dangerousArguments();
    SinkKind kind();         // SQL | COMMAND | TEMPLATE | DESERIALIZE
}`,
    notes: [
      "Registry 只存事实，不触发织入；织入仍由 InterceptorRegistry 决定。",
      "快照用于控制面漂移检测：期望源汇 vs 实际注册。",
      "同一方法可注册多个 spec，按 kind 去重。",
    ],
  },
  {
    id: "C-POSITION",
    name: "TaintPosition",
    module: "weaver-girl-api · taint",
    status: "stable",
    summary:
      "位置模型必须能表达参数、返回值、字段、局部变量与数组元素，否则 finding 只能指到方法，指不到变量。",
    code: `package com.weavergirl.api.taint;

@Stable(since = "2.0")
public final class TaintPosition {
    public enum Kind { ARGUMENT, RETURN, FIELD, LOCAL, ARRAY_ELEMENT }

    private final Kind kind;
    private final String owner;      // 内部名，如 com/example/UserController
    private final String method;     // 可空（字段）
    private final String descriptor; // JVM 描述符，可空
    private final int index;         // 参数/局部变量槽位，-1 表示不适用
    private final List<PathSegment> path;

    public TaintPosition append(PathSegment segment); // 不可变追加
    public String display();          // 人类可读，产品可覆盖
}

@Stable(since = "2.0")
public final class PathSegment {
    public enum Kind { ARGUMENT, RETURN, FIELD, ARRAY, MAP_VALUE, SANITIZER }

    private final Kind kind;
    private final String name;   // 字段名/方法名
    private final int index;     // 数组下标，-1 表示未知
}`,
    notes: [
      "path 只增不改；超过 64 段截断并打标 truncated=true。",
      "display() 不保证跨版本一致，机器消费请用结构字段。",
      "序列化格式进 TCK，控制面与 bench 都依赖它。",
    ],
  },
  {
    id: "C-TAG",
    name: "TaintTag / tag-untag",
    module: "weaver-girl-api · taint",
    status: "experimental",
    summary:
      "把“这段数据被谁标记过”从隐式状态变成显式标签，支撑多产品共享污点而不互相污染语义。",
    code: `package com.weavergirl.api.taint;

@Experimental(since = "2.0")
public interface TaintTag {
    String productId();
    String name();          // 如 "xss" / "sqli" / "pii"
    Map<String, String> attributes();

    static TaintTag of(String productId, String name) { ... }
}

@Experimental(since = "2.0")
public interface TaintTagger {
    /** 在 advice 内调用；幂等。 */
    void tag(Object value, TaintTag tag);
    void untag(Object value, TaintTag tag);
    Set<TaintTag> tagsOf(Object value);
}`,
    notes: [
      "tag 带 productId，A 产品的标签对 B 产品默认不可见。",
      "untag 只能移除自己产品的标签，越权抛 SecurityException。",
      "字符串由 taint=true 的底座传播负责，标签不复制到每个字符。",
    ],
  },
  {
    id: "C-MANIFEST",
    name: "ProductManifest",
    module: "weaver-girl-api · product",
    status: "draft",
    summary:
      "多产品同 JVM 的准入证：这个产品是谁、要碰哪些切点、要多少资源、冲突时听谁的。",
    code: `package com.weavergirl.api.product;

@Draft(since = "2.0")
public interface ProductManifest {
    String productId();          // 反向域名，如 "io.openiast"
    String version();            // 语义化版本
    String apiVersion();         // 要求的最低底座 API
    Set<Capability> capabilities();
    List<PointcutGrant> pointcuts();   // 只允许碰这里声明的
    Quota quota();               // 时间/速率/队列上限
    ConflictPolicy conflictPolicy();   // ALL | FIRST | VETO
    Map<String, String> metadata();
}

public interface PointcutGrant {
    String pattern();            // 类/方法匹配
    Set<Slot> slots();
    String justification();      // 必填，审计用
}

public interface Quota {
    Duration maxAdviceTimePerMinute();
    int maxEventsPerSecond();
    int maxQueueDepth();
    Action onExceed();           // DROP | DEGRADE | DISABLE
}`,
    notes: [
      "manifest 在插件 jar 的 META-INF/weaver-girl/product.json，加载时校验。",
      "未声明的切点注册直接拒绝，并写审计日志。",
      "quota 的默认值必须安全：宁愿少采，不可拖垮宿主。",
    ],
  },
  {
    id: "C-CONTROL",
    name: "ControlPlaneClient",
    module: "weaver-girl-core · control",
    status: "experimental",
    summary:
      "agent 侧唯一的控制面入口。pull 为主，push 只作为唤醒信号；断网必须能回到 last-known-good。",
    code: `package com.weavergirl.api.control;

@Experimental(since = "2.0")
public interface ControlPlaneClient extends Closeable {
    /** 注册并拿到 agentId；token 一次性。 */
    AgentIdentity register(RegistrationRequest request);

    /** 长轮询或定时拉取；304 表示无变化。 */
    ConfigEnvelope pull(String etag);

    /** 原子应用；失败保持旧版本并上报。 */
    ApplyResult apply(ConfigEnvelope envelope);

    /** 心跳携带版本、健康、计数器。 */
    void heartbeat(AgentHealth health);

    /** 本地 last-known-good，进程重启后仍可用。 */
    ConfigEnvelope lastKnownGood();
}

public interface ConfigEnvelope {
    String version();            // 单调递增
    String etag();
    byte[] payload();            // 规则包
    byte[] signature();          // Ed25519
    Instant issuedAt();
}`,
    notes: [
      "所有写操作必须幂等，网络重试不能产生双份规则。",
      "验签失败一律拒绝，且保留旧配置。",
      "控制面不可用时，agent 不得阻塞启动。",
    ],
  },
  {
    id: "C-PLUGIN",
    name: "PluginMetadata",
    module: "weaver-girl-api · plugin",
    status: "stable",
    summary:
      "把“支持哪些版本、证据在哪、属于哪个等级”变成可机器读取的元数据，兼容矩阵不再靠人写。",
    code: `package com.weavergirl.api.plugin;

@Stable(since = "2.0")
public interface PluginMetadata {
    String id();
    String version();
    String apiVersion();
    Set<String> testedVersions();     // 如 ["6.1.x", "6.2.x"]
    Tier tier();                      // VERIFIED | COMMUNITY | EXPERIMENTAL
    List<EvidenceRef> evidence();     // CI 报告 / smoke / issue
    Set<Capability> capabilities();
}

public enum Tier { VERIFIED, COMMUNITY, EXPERIMENTAL }

public interface EvidenceRef {
    String kind();        // CI | SMOKE | BENCH | MANUAL
    String url();
    Instant capturedAt();
}`,
    notes: [
      "元数据放 META-INF/weaver-girl/plugin.properties，构建期生成。",
      "tier=VERIFIED 必须有 CI 证据，否则加载时降级并告警。",
      "目录站与控制面读同一份元数据，不维护第二套清单。",
    ],
  },
  {
    id: "C-HOOK",
    name: "Hook 优先级与冲突策略",
    module: "weaver-girl-api · hook",
    status: "draft",
    summary:
      "两个产品拦同一方法时，必须有确定顺序和可解释结果；否则“多产品”只是把不确定性装进同一个 JVM。",
    code: `package com.weavergirl.api.hook;

@Draft(since = "2.0")
public interface Hook {
    String productId();
    int priority();                 // 建议区间 -1000..1000，小者先执行
    ConflictPolicy policy();        // ALL | FIRST | VETO
    /** 返回 veto 原因则短路后续 hook；仅 VETO 策略生效。 */
    Optional<String> invoke(HookContext context);
}

public enum ConflictPolicy { ALL, FIRST, VETO }

public interface HookContext {
    String className();
    String methodName();
    Object[] args;
    Map<String, Object> attributes();  // 产品间只读共享
}

/** 冲突解析结果可审计，控制面可查询。 */
public interface HookChainReport {
    List<String> order();
    Optional<String> vetoedBy();
    List<String> skipped();
}`,
    notes: [
      "同优先级按 productId 字典序稳定排序，保证可复现。",
      "VETO 只能由 manifest 显式申请，默认 ALL。",
      "单个 hook 抛异常只跳过自己，不影响链上其他产品。",
    ],
  },
];
