# 探险纪元 Adventure Epoch — 2.0.3 修复说明
### 稳定 / 流畅 / 运行期 Bug 修复（优先级：稳定 > 流畅 > 丰富）

> 本文件随包打包，安装后位于实例根目录，可随时删除。
> 2.0.3 在 2.0.2「能正常启动」的基础上，修复了两个**运行期已知 Bug**（PMMO 灵敏失控、区块加载缓慢），
> 并做了一轮主动隐患排查。**未删除任何内容模组**，世界观与玩法设计原样保留。

---

## ★ 一、修复运行期 Bug ①：PMMO「灵敏(agility)」属性只增不减的失控增长

**根因（已定位到具体机制）**
- RPG 属性系统 = **Project MMO (PMMO)**；问题技能 = **灵敏 agility**（`pmmo.agility` 中文即「灵敏」）。
- PMMO 在玩家**奔跑/跳跃/疾跑跳/移动**时持续给「灵敏」加经验（事件 `SPRINTING/JUMP/SPRINT_JUMP…`）；
  而「灵敏」每升一级又叠加 `minecraft:generic.movement_speed`（移动速度）属性 →
  形成「移动→升级→更快→获得更多灵敏经验」的**滚雪球**，于是移动速度属性只增不减、无上限缓慢膨胀。
  「游泳 swimming」技能同理（靠游泳/潜水升级）。

**改了什么**
- 新增 `defaultconfigs/pmmo-server.toml`，用 PMMO 自带的 `[Levels."Skill Modifiers"]`
  （含义：对指定技能 XP 做乘法修正）把 `agility = 0.0`、`swimming = 0.0`。

**为什么这样改**
- 这是 PMMO 官方配置项、经其 codec 校验的合法值；倍率 0 = 任何来源的相关经验 ×0 = **彻底断掉滚雪球**。
- 只动这两个「纯靠移动被动升级」的技能；采矿/伐木/挖掘/农业/战斗/魔法等技能**完全不受影响**，PMMO 玩法整体保留。
- 比逐个清零十几个移动事件表更稳——路径浅、不易因 TOML 序列化格式写错而静默失效。

**引入的新风险（便于审计）**
- 灵敏/游泳将停留在 1 级，其速度加成≈基线（可忽略）。
- 若某物品/方块把「灵敏」设成使用需求，理论上会无法满足；但本包 PMMO 默认 Requirements 关闭，无锁内容风险。
- 仅对**新建世界**自动生效；**已有存档**需把该文件手动复制到 `存档/serverconfig/pmmo-server.toml` 再进世界。
- 想恢复「缓慢温和、不失控」的成长：把 0.0 改成如 0.1（原速 10%），由 PMMO 的 Max Level 自然封顶；切勿同时填 `Global Modifier`（二者互斥）。

## ★ 二、修复运行期 Bug ②：区块加载缓慢（多管齐下）

**根因**
- 世界生成 mod 极多（Terralith / BoP / Oh The Biomes We've Gone / Regions Unexplored / Tectonic / Incendium…）
  + 海量结构 mod，单区块生成成本本就高；叠加两个放大器：
  1. **原版把后台线程池（世界生成/区块构建）硬上限锁死 7 条**，无论 CPU 多少核——本机 16 核/32 线程被白白浪费；
  2. **Distant Horizons 默认开「远景世界生成」**，会用一组按核心数推算的线程抢先生成渲染距离外的远景，与「你真正走进去的近处区块」抢 CPU。

**改了什么**
1. 新增 `config/smoothboot.json`：当前通用默认把后台主工作线程 `threadCount.main` 设为 **6**（高端 16 核/32 线程机器可手动升到 10~12，弱机按物理核心数−2）。
2. 新增 `config/DistantHorizons.toml`：DH 保持 `numberOfThreads=4`、`threadRunTimeRatio=0.25`，并降低 BLOCK 级 LOD、双通道淡入与过高服务器同步请求——
   **保留远景观感**，但让近处区块优先、DH 远景稍慢补齐，不再相互饿死。
3. 新增 `options.txt`：当前默认渲染距离 **8**、模拟距离 **6**、实体距离缩放 0.5——进一步收紧「需要即时加载的区块环」，配合 DH 提供远景。
4. ServerCore 维持其性能向默认值（DAB 动态实体 AI、激活范围、`reduce-sync-loads` 异步区块加载等），整体 TPS 更稳，区块生成不被实体 tick 拖累。

**引入的新风险**
- `smoothboot.json` 当前默认 `main=6` 更通用；高端 16 核/32 线程机器可手动升到 10~12，弱 CPU 仍建议（物理核心数−2），避免过度抢占。
- DH 远景填充会比默认略慢（探险时一般无感）。
- `options.txt` 会在**重新导入整合包**时覆盖你的视频设置（仅这几项 + 其余回默认）；首次安装无影响。

---

## 二、主动隐患排查结论（静态审查，无法在本机实跑前 100% 确认运行期）

- ✅ **启动链完整**：2.0.1 崩溃的 8 条报错（4 根因）在 2.0.2 已全部修好，且经复核——
  `irons_lib 1.20.1-1.1.0` 满足 `[1.20.1-1,1.20.1-2)` 并带出 geckolib 4.8.3；`obscure_api 18`≥15；`croptopia 2.3.2`≥2.0.5；Forge 已锁 47.4.0；冲突的 `textrues_embeddium_options` 已移除。
- ✅ **Create 6.0.8 生态可加载**：createaddition `[6.0.3,)`、steam_rails `[6.0.7,)`、createdeco（软下限 6.0.2）、create_enchantment_industry（明示 for 6.0.8）均兼容；Create 6.0.8 需 Forge `[47.1.3,)`（满足）。
- ✅ **ImmediatelyFast 1.5.4+1.20.4** 声明支持 `[1.20,1.20.4]`，含 1.20.1，不会因 mixin 目标错配崩溃。
- ✅ **「仅 /tpa」规则闭环**：FTB Essentials 已锁死（仅 tpa/kickme 开，home/warp/back/spawn/rtp/tpl/tpx/jump 及 fly/speed/god 等全关）+ KubeJS 运行期强制 + 死亡不掉落 + Iron's 法术 teleport/recall 已禁。
- ⚠️ **遗留（非崩溃、属设计/观感）**：
  - Relics 的 `magic_mirror`（≈传送回家）等少数饰品仍可短/长传送，技术上绕过「仅 /tpa」；如要严格闭环，可在 Relics 配置禁用对应饰品。
  - 大量世界生成/结构 mod 仍使区块生成偏重（已用上面手段缓解，未削内容以保「丰富」）。
  - DH + Oculus 光影可能有轻微远景接缝（仅观感）。
  - `DungeonsAriseSevenSeas` 文件名标 1.19.2（Modrinth 标记 1.20.x，沿用 2.0.2 结论）。

## 三、最大单项提升：把游戏切到独显
- 你的崩溃日志显示 Minecraft 选中了**核显 AMD Radeon 610M（512MB 显存）**，而非 **RTX 5070 Ti Laptop**。
- Windows「设置 → 系统 → 屏幕 → 显示卡(图形设置)」给 `javaw.exe` 指定「高性能 / NVIDIA GPU」，帧数与 DH/光影体验会**大幅**提升——这比任何包内配置都管用。

## 四、推荐启动设置
- Java 17+（你用 21，OK）；Forge **47.4.0+**；内存 `-Xmx8G`～`-Xmx10G`；G1GC（你当前 JVM 参数已合理）。

---
*探险纪元 Adventure Epoch v2.0.3 — 修复 PMMO 灵敏失控与区块加载缓慢，并完成一轮稳定性排查；未改动玩法设计与世界规则。*
