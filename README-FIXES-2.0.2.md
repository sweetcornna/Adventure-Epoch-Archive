# 探险纪元 Adventure Epoch — 2.0.2 修复说明
### Playability fix notes (crash-fix round)

> 本文件随包打包，安装后位于实例根目录，可随时删除。
> 2.0.2 在 2.0.1 基础上修复了"能进加载、但在 Mod 加载阶段崩溃"的全部报错。

---

## ★★★ 2.0.2 启动崩溃修复（最重要，请先看这里）★★★

2.0.1 补好了 `cupboard` 让游戏能开始加载 Mod，于是暴露出**下一批**报错（Forge 一次性列出 8 条，
归为 4 个根因）。**全部已修复**：

### ① 【必须】Forge 版本过低 → 已要求升级到 **47.4.0**
有 4 个 Mod 要求 Forge **47.4.0 及以上**，而原包写的是 47.3.0，导致它们全部加载失败：
`Presence Footsteps`、`Oh The Biomes We've Gone`、`Just Enough Breeding`、`Iron's Spellbooks`。
→ 已把整合包要求的 Forge 版本改为 **47.4.0**。

> **你需要做的**：用 **Forge 47.4.0**（或更高 47.4.x）启动本整合包。
> - 重新导入 `探险纪元-2.0.2.mrpack` → 启动器会自动安装 Forge 47.4.0；**或**
> - 在 PCL 里把当前实例的 Forge 更新/重装为 **47.4.0**（设置 → 安装管理 → 更换 Forge 版本）。

### ② 【必须】补齐 3 个缺失的前置 Mod（已内置进 `mods/`）
原包带了"附属/扩展"，却漏装了它们依赖的"本体/库"，导致崩溃。已下载官方版本放进 `mods/`：

| 缺失前置 | 谁需要它 | 已内置版本 |
|---|---|---|
| **`croptopia`**（作物本体）| `croptopiadelight`（要求 ≥2.0.5）| `Croptopia-1.20.1-FORGE-2.3.2.jar`（选 2.x 与扩展匹配，避免 4.x 跨版本不兼容）|
| **`irons_lib`**（法术库）| `irons_spellbooks` 3.16.1 | `irons_lib-1.20.1-1.1.0.jar` |
| **`obscure_api`** | `aquamirae`（要求 ≥15）| `obscure_api-18.jar` |

### ③ 【必须】移除与 Embeddium 冲突的 `TexTrue's Embeddium Options`
`embeddium 0.3.31`（1.20.1 的最终版）**明确判定 `textrues_embeddium_options` 不兼容**
（报错 `only supports … 0.0.0-NOT-COMPATIBLE`），二者无法共存。
→ 已从整合包**移除 `textrues_embeddium_options-0.1.5`**。Embeddium 本体保留，性能优化不受影响，
只是少了那一个独立的"视频设置"美化界面（用原版视频设置即可，需要的话可自行换装兼容的选项 Mod）。

> 连同 2.0.1 内置的 `cupboard`，现在 `mods/` 里共内置了 **4 个补齐的前置/库**。

---

## 一、2.0.1 已修复项（回顾）
1. **【致命】补 `cupboard-1.20.1-3.7.jar`**：`connectivity` 强制依赖它，缺失会卡在加载界面。
2. **【严重】env 修正**：`YungsBetterCaves` / `DungeonsAriseSevenSeas` / `tlc_forge` 由
   `client:unsupported` 改为 `client:required`，否则单人模式不安装、对应内容永不生成。
3. **【体验】修复整合包名称/简介乱码** → 正确 UTF-8「探险纪元 Adventure Epoch」。
4. **规则脚本加固** `kubejs/server_scripts/adventure_rules.js`：更正错误注释、扩充提权类 Mod 自检、
   写明"永不给玩家 OP/权限等级 2/瞬移指令"的核心不变量。

## 二、已复核确认"不是问题"
- `DungeonsAriseSevenSeas` 文件名带 `1.19.2` 但 Modrinth 标记为 **Forge 1.20–1.20.4**，可正常加载。
- `azurelib-neo` 是 1.20.1 Forge 正确构件；`Quark` 用 `Zeta`（已含）；FTB 任务线 7 章 ID 全部有效。

## 三、推荐启动设置
- **Java 17 或更高**（你的崩溃日志显示用的是 Java 21，没问题）。
- **Forge 47.4.0+**（见上文 ①）。
- **内存 6–8 GB**（`-Xmx8G`）。232 Mod + 大量结构/地形较吃内存。
- 你的显卡是 RTX 5070 Ti Laptop（很强），但日志里 Minecraft 选中的是核显 **AMD Radeon 610M**。
  若想用独显跑：在 Windows「图形设置」里给 Java(`javaw.exe`)指定"高性能/NVIDIA GPU"，帧数会大幅提升。

## 四、可选：首次进游戏后再做的早期难度/规则微调
（这些 Mod 的配置首启后才在 `config/` 或 `saves/<世界>/serverconfig/` 生成，按真实键名改最稳妥）
- 降低早期难度堆叠：`ScalingHealth`（世界数据包 `sh_mechanics/difficulty.json`）、`Champions`
  （`config/champions-entities.toml` 刷新几率≈0.06、`champions-ranks.toml` 降词缀）、
  `Cave Dweller` / `The Man From The Fog` / `Born in Chaos`（拉长出现间隔、降权重）。
- 想更严格地贯彻"仅 /tpa"：在对应 Mod 配置禁用可拾取的传送饰品
  （Relics 的 `magic_mirror`/`space_dissector`/`spatial_sign`、Artifacts 的 `chorus_totem`/`warp_drive`）。
- 光影：选项 → 视频设置 → 着色器，内置 BSL / Complementary / Photon，默认关闭。

---
*探险纪元 Adventure Epoch v2.0.2 — 仅修复可玩性与启动错误，未改动玩法设计与世界规则。*
