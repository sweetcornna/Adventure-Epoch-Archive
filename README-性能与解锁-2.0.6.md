# 探险纪元 Adventure Epoch — 2.0.6：解除工具使用限制 + 性能再优化

> 本文件随包打包，安装后位于实例根目录，可随时删除。
> 2.0.6 做两件事：(A) 把 PMMO 等限制类 mod 的“使用工具/装备门槛”全部取消、只保留增幅；(B) 在已有优化基础上再做一轮安全提速。

## A.「只增幅、不限制」—— 解除工具/装备使用门槛（核心改动）
经反编译核实：**Project MMO (PMMO) 的需求系统默认是开启的**——它的 `buildRequirements` 给每一种行为(ReqType)的
`"<类型> Req Enabled"` 开关**默认全为 true**，并由 AutoValues 按材质等级自动给物品安上“使用需求”。于是高级镐/盔甲/武器
会因技能等级不足而**无法使用**。这正是“限制不能使用工具”的来源（本包没有其它同类限制 mod，已审计确认）。

**改了什么**（`defaultconfigs/pmmo-server.toml` 新增 `[Requirements]` 段，全部置 false）：
`WEAR / TOOL / WEAPON / USE / PLACE / BREAK / USE_ENCHANTMENT / INTERACT / ENTITY_INTERACT / KILL / TRAVEL / RIDE / TAME / BREED` 的
“Req Enabled”全部 = false → **任何使用限制不再生效，工具/武器/护甲/方块/物品永久可用**。
PMMO 的增益(perk / bonus，即“增幅”，如挖掘速度、攻击等)由 PerksConfig/bonuses 另行控制，**照常生效**——即“只能够增幅”。

**风险/可逆**：移除了 PMMO 的技能门槛玩法（这正是你要的）；进度感更多来自任务线与探索。增益侧完整保留。
**⚠️ 已有存档须手动生效**：本文件只对【新建世界】自动生效。**老存档**请把
`defaultconfigs/pmmo-server.toml` 复制到 `存档/serverconfig/pmmo-server.toml` 覆盖，再重进世界。

## B. 性能再优化（本轮新增）
- **Sound Physics Remastered**（`config/soundphysics/soundphysics.properties`）：环境声学光线
  `environment_evaluation_ray_count` 32→**16**、`environment_evaluation_ray_bounces` 4→**2**。
  音频光追是持续性 CPU 开销，减半后混响仍在、听感几乎无差，CPU 明显减压。

## C. 审计结论：以下已是最优，无需改动（避免误关）
- **ServerCore**：DAB 动态实体 AI、activation-range、reduce-sync-loads 等**默认即开**，本包实体密度高，保持默认即最优。
- **EntityCulling**：遮挡剔除默认生效；其 1.10.4 版本**没有** `skipMarkerArmorStands` 这个键（审计初稿误报，已核实剔除）。`tickCulling` 保持默认 false（开启会让 Alex's Mobs/Boss AI 异常）。
- **FerriteCore / Saturn / MemoryLeakFix / BadOptimizations / Clumps / AI-Improvements**：装上即生效的内存/分配/批处理优化，**保持默认全开**即可。
- 这些与当前通用化的 `smoothboot main=6`（高端机器可手动升到 10~12）、`DistantHorizons` 线程/画质收敛、`options.txt` 渲染8/模拟6 正向叠加。

## D. 可选·进阶提速（按需自行开启，非默认）
按收益从高到低，权衡“画面/内容”后可手动尝试：
1. **切到独显**（最大单项提升）：Windows 图形设置给 `javaw.exe` 指定 RTX 5070 Ti。这比任何包内配置都管用。
2. **JVM/内存**：`-Xmx8G`~`-Xmx10G` + G1GC（你当前参数已合理）。
3. **结构密度**（worldgen 提速、但减少结构）：对最密的 1~2 个结构 mod，用数据包覆写其
   `worldgen/structure_set/*.json` 的 `placement.spacing`/`separation`（整体 +20~30%，**务必 spacing > separation，否则世界生成崩溃**）。
4. **Distant Horizons 远景画质**：本包默认保留 128 区块远景半径，但把 BLOCK 级细节、双通道淡入、过高生物群系混合与服务器 LOD 请求压低；弱显卡可继续在游戏内降低 DH 质量预设。
5. **Embeddium 树叶/天气**：游戏内视频设置把 Leaves/Weather Quality 调 Fast（省 GPU，树叶会变不透明，画面略降）。
6. **ModernFix `mixin.perf.dynamic_resources=true`**（`config/modernfix-mixins.properties`）：显著降内存/显存，但本包材质 mod 多、少数模型可能丢贴图，出现问题即回退 false。独显大显存下收益有限，故不默认开。

---
*探险纪元 Adventure Epoch v2.0.6 — 解除工具使用限制(只留增幅) + Sound Physics 降耗；其余优化经审计确认为最优默认，未改既有规则。*
