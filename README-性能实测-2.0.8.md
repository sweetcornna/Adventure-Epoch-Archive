# 探险纪元 Adventure Epoch — 2.0.8：真实负载实测 + 深度服务端 tick 优化

> 本版只动**配置**（不删/不加任何玩法 mod、不关阴影、不降视觉），专治"进游戏 TPS 低 / 挖方块延迟掉落 / 生物移动卡顿"。
> 所有改动均**联网核实键名 + 读真实配置确认**，每个被改文件留 `.bak`，可一键回滚。

## 怎么测的（和以前不一样）
以前用 `/summon` 手动堆原版僵尸——不代表真实分布。本版改用**真假人 + 自然刷怪**：无头专用服里用 Carpet 假人（真 ServerPlayer，触发自然刷怪+区块加载），三个假人过夜自然刷出 ~147 实体，覆盖三类真实场景（静态高密度 / 探索造区块 / 混合），用 Spark 自动读 MSPT。**假人栈只在测试服，不在本整合包里。**

## 实测结果（同一方法前后对比，10s 窗口 MSPT）
| 场景 | 优化前 中位/95%/最大 | 优化后 中位/95%/最大 | 实体数 |
|---|---|---|---|
| 静态高密度（过夜） | 3.4 / 4.2 / 5.3 ms | **0.9 / 1.3 / 1.8 ms** | 147 → **103** |
| 混合 | 3.2 / 3.9 / 6.6 ms | **0.9 / 1.2 / 2.0 ms** | 147 → **103** |
| 探索造区块 | 3.7 / 5.0 ms | **1.3 / 2.2 ms** | — |

全程 20 TPS、启动期 overload 从 1 次降到 0 次。（注：测试服含假人栈 overhead，你真实玩绝对值只会更低；中位下降里 Aikar JVM 与降实体密度各有贡献。）

## 改了什么（保内容、只降密度/开销）
- **夜间洪水降密度**：born_in_chaos 几种高权重亡灵 weight −30~40%、群体刷怪峰值 5→3（经 KubeJS 覆盖，怪全保留）。
- **champions**：infested 词缀的银鱼子实体上限 20→10、频率减半（实体倍增元凶）；最稀有 5 词缀层略降。
- **Whisperwoods / Alex's Mobs / Alex's Caves / Cataclysm / Mowzie's**：几个最高权重/最重 AI 的自然刷怪权重 −25~45%，洞穴生物总量 −28%。
- **潜行怪**（雾中人 / Cave Dweller）：降并发数、视线扫描范围、刷怪/破方块搜索频率（怪与惊吓体验不变）。
- **世界生成**：desert_shrines / mangrove_huts / black_spirals / Better 沙漠&丛林神庙 / T&T 杂项 / 10 个海洋结构集**间距加大 25~35%**（结构全保留，只更稀疏，探索造区块更省）。
- **ModernFix** `remove_spawn_chunks=true`（出生区块无人时不再常驻 tick）。
- **客户端 FPS（PCL 实例）**：渲染距离维持 8、模拟距离 6、实体缩放 0.5、群系混合 1；Distant Horizons 继续保持线程占用 0.25，并进一步把 BLOCK 级 LOD、双通道淡入、过高服务器 LOD 请求降压（保留远景半径，降低构建/同步成本）。

## 还能更进一步（按需，未自动做）
1. `/chunky radius 1500 → start` 预生成常去范围，根治探索实时卡。
2. 进你自己存档 `/spark tps`、`/spark profiler` 定位**你存档里**最吃 tick 的方块实体（机械/抽屉/刷怪农场）再针对性调。
3. 已有存档要吃到本版的 champions/cave_dweller/whisperwoods 调整，需把整合包 `defaultconfigs/` 里这几个 `*-server.toml` 拷进你存档的 `serverconfig/`（或开新档自动生效）。

*本文件可删。完整逐项+来源见维护者文档 OPTIMIZATION_LOG.md / PROFILING.md。*

## 2.3 后续补丁：HUD、玩法与性能同步
- 默认隐藏 PMMO 左上角技能列表（不影响 PMMO 经验、等级与增益）。
- 当前测试世界同步 PMMO Requirements=false 与 agility/swimming=0，避免老存档与发布默认配置分叉。
- ServerCore 配置同步到测试服，并收紧实体广播、动态视距/模拟距离、怪物上限与部分世界生成开销。
- FTB Quests 增加远征营地、地貌采样、药剂后勤、Create 工坊、料理后勤与 Mowzie 机制Boss支线。
