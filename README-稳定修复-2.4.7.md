# 探险纪元 2.4.7 稳定修复说明

本版默认移除 Voxy、默认光影/Oculus、Distant Horizons 与 Connector/Fabric API 桥接层；C2ME 作为必需的 Forge 原生区块生成/TPS 组件保留，并配套更保守的安全配置。默认渲染基线：Embeddium + EntityCulling + ModernFix + FerriteCore。

## 已修复/验证目标

- 区块已加载但不显示：移除 Voxy/Oculus/DH/桥接层渲染风险栈；C2ME 仅保留区块生成/TPS 用途，并关闭高风险并行 feature 生成。
- R 键崩溃：JEI 仍为 R，其它 R 绑定改为组合键或未绑定。
- 暮色森林入口：先用稳定基线验证；若仍崩，按日志逐个定位优化/worldgen mod。
- TPS/FPS：默认模拟距离 6；保留 ServerCore、Chunky、Radium，并恢复 C2ME 以避免新区块生成导致 TPS 异常低下。

## 控制变更

- JEI 配方：R
- Structure Gel 工具界面：Ctrl+B
- Small Ships sail：Ctrl+R
- Soulslike Weaponry parry：Alt+R
- Quark variant selector：Shift+R
- Oculus/Iris shader reload：未绑定（默认包不启用 Oculus）

## C2ME 策略

- C2ME 保留：`c2meF-0.2.0+alpha.12-all.jar`。
- 主配置：`config/c2me.toml`。
- 安全取向：`enforceSafeWorldRandomAccess=true` 保持故障检测，不再把已知跨线程随机访问降级为警告；`threadedWorldGen.enabled=false`、`allowThreadedFeatures=false`、`asyncScheduling=false` 让模组结构与实体生成留在服务端线程。保留安全的异步区块 I/O，并使用 `globalExecutorParallelism=4`、`noTickViewDistance.enabled=false`、`maxConcurrentChunkLoads=2`、`ensureChunkCorrectness=true`、`optimizeAsyncChunkRequest=false`、`reduceLockRadius=false` 控制加载积压。
- Connector/Fabric API 不因 C2ME 恢复而恢复；当前 C2ME 候选 jar 是 Forge/javafml 元数据。

## 默认移除/排除

- Voxy
- Oculus 默认光影路径
- Distant Horizons
- Sinytra Connector / Fabric API / Forgified Fabric API 桥接层

## 可选 Distant Horizons 客户端 Profile

另行提供 `2.4.7-dh-client` 可选客户端包，用于原生 Forge/Embeddium 渲染 + Distant Horizons 远景测试：

- 包含：Embeddium、C2ME、Chunky、ServerCore、Distant Horizons `3.1.2-b-1.20.1`。
- 仍排除：Voxy、Oculus/Iris 默认光影、Sinytra Connector、Fabric API、Forgified Fabric API。
- DH 仅作为客户端/集成服 profile；不要把 DH jar 放进 dedicated server 包。
- 起始 DH 配置保守：LOD 半径 128、4 个 DH 线程、`threadRunTimeRatio = "0.25"`、`threadPriority = 5`、`distantGeneratorMode = "PRE_EXISTING_ONLY"`。
- 若探索时仍卡顿，优先用 Chunky 预生成常用范围，或进一步把 DH 远景生成关闭/降低；不要直接恢复 Voxy/Oculus/桥接层。

## 可选 Oculus 光影客户端 Profile

另行提供 `2.4.7-oculus-client` 可选客户端包，用于原生 Forge/Embeddium 渲染 + Oculus 光影测试：

- 包含：Embeddium、C2ME、Chunky、ServerCore、Oculus `1.20.1-1.8.0`。
- 默认光影配置：`BSL_v10.1.3.zip`、`maxShadowRenderDistance=16`。
- 仍排除：Distant Horizons、Voxy、Sinytra Connector、Fabric API、Forgified Fabric API、Rubidium/Sodium、OptiFine、TexTrue's Embeddium Options、Reese's Sodium Options。
- 这是客户端专用 profile；不要把 Oculus jar 放进 dedicated server 包。
- Oculus profile 采用与基础版相同的 fail-closed C2ME 安全策略（4/2、关闭 threaded worldgen/async scheduling），旧的 8/6 threaded 路线结果仅是历史预生成证据。
- 按最佳实践，Oculus 光影 profile 与 DH 远景 profile 分离；DH + Oculus 仅作为不受支持的实验 profile，point05 视觉门仍未通过。

## 区块预生成与性能声明

- 推荐在无玩家时使用 Chunky，按维度和区域分批预生成；不要把 Chunky 预生成与高速探索新区块同时进行。
- 已完成真实 Forge dedicated-server 五路线比较。稳定 4/2 用时 `[67,41,44,73,77]` 秒，候选 6/3 `[67,41,43,77,80]` 秒；十次均完成 radius 64 的 exact 81/81 full terrain，Java 正常退出，unsafe-random、CME、POI mismatch、fatal 均为 0。
- 6/3 的配对中位吞吐提升为 0%，最差路线 -5.1948%，未达到至少 +10% 的晋级门槛，因此**不推广 6/3，继续使用 4/2，也不继续测试 6/4**。
- 早期 `safe-baseline-r14` 与 r20-r22 是 harness/debug evidence，不属于正式 N=5。正式结果来自 `audit/verification/formal-n5-20260713/`。
- 这组测试是 dedicated Chunky correctness/throughput 证据，且两 arm 分批采集、计时为整秒；它不等于集成客户端 virgin-route 20 TPS/FPS。旧 Oculus 预生成路线约 19.98 TPS / 116.9 平均 FPS 的结论也只适用于预生成路线。

## 已知上游/二进制冲突

- `improved_screen=false` 不会阻止 Amendments 的 lectern mixin 加载；Iron's Spellbooks/Amendments 的 overwrite 警告仍存在，暂不以删内容方式处理。
- CorgiLib/Oh The Trees You'll Grow、Croptopia/Platform、Radium/ModernFix/ServerCore 仍有 deterministic mixin ownership 警告。Radium 有显著历史实测收益，内容模组也涉及存档与任务，因此在完成功能 smoke 和 N≥5 A/B 前不删除。
- point05 已定位为真实大面积冷/冻洋上的有限渲染足迹；现有非破坏配置不能自动收敛为 clean，保持 blocker 状态。

## 回滚

旧版 2.4.6 仍保留在 release 目录。如果新版遇到严重问题，请保留 crash-reports 与 latest.log，再回退到 2.4.6。
