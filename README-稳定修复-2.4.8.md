# 探险纪元 2.4.8 稳定版说明

Minecraft 1.20.1 / Forge 47.4.0。

2.4.8 延续已经完成真实 dedicated-server N=5 收敛的 **safe-4-2** 基线，不用更激进但没有吞吐收益的 6/3：

- `globalExecutorParallelism=4`
- `maxConcurrentChunkLoads=2`
- `enforceSafeWorldRandomAccess=true`
- `threadedWorldGen.enabled=false`
- `allowThreadedFeatures=false`
- `asyncScheduling=false`
- `reduceLockRadius=false`
- 保留异步区块 I/O
- ServerCore 是唯一的 spawn-chunk 管理者

2.4.8 还将 Spartan Weaponry 的四个敌对生物随机装备开关固定为禁用：Zombie、Skeleton、Piglin/Piglin Brute 和 Wither Skeleton。对应 `config/spartanweaponry-common.toml` 的 `[loot]` 段，四个键均置为 `true`：`disable_spawning_zombie_with_weapon`、`disable_spawning_skeleton_with_longbow`、`disable_spawning_piglin_with_weapon`、`disable_spawning_wither_skeleton_with_weapon`。真实集成客户端先后复现了 Wither Skeleton 与普通 Skeleton 在结构生成时从 Worker-Main 执行装备初始化，而该模组共用的 `ItemRandomizer` 会读取仅归 Server thread 所有的世界随机源。此修复保留 C2ME correctness detector、Spartan Weaponry 模组、玩家武器/配方、箱子战利品与村民交易，只停用这些敌对生物出生时的随机 Spartan 武器替换。

默认渲染栈为 Embeddium + EntityCulling + ModernFix + FerriteCore。稳定版继续排除 Voxy、Oculus/Iris 默认光影、Distant Horizons、Sinytra Connector、Fabric API、Forgified Fabric API、Rubidium/Sodium、OptiFine 及相关桥接层。

## 两种交付格式

- 在线版 `.mrpack`：安装时由启动器按清单 URL 下载模组；清单包含文件大小和 SHA 哈希。
- 完整离线版 `.zip`：已包含清单中的全部模组与 overrides；不包含 Minecraft/Forge 公共库、Java、PCL 登录信息、用户存档、日志、崩溃报告或运行缓存。

两个格式对应同一份 2.4.8 游戏内容。离线包使用单一顶层目录 `探险纪元 Adventure Epoch/`。

## 验证边界

发布验证分别执行：

1. 从最终在线包构建的真实 Forge dedicated server 启动与 Chunky 81/81 区块正确性测试；
2. 在线版安装出的隔离客户端实例真实启动、进入世界与交互测试；
3. 离线版解包出的隔离客户端实例执行相同测试；
4. 在线/离线实例文件树一致性检查。

Dedicated Chunky 结果只证明服务端启动、区块生成与声明的安全信号，不等于客户端 FPS/TPS、渲染或交互证明。客户端结论只适用于实际执行并留下日志/截图的隔离实例。

## 操作提示

- JEI 配方：R
- Structure Gel 工具：Ctrl+B
- Small Ships sail：Ctrl+R
- Soulslike Weaponry parry：Alt+R
- Quark variant selector：Shift+R
- 默认模拟距离：6
- 推荐在无人/低峰时用 Chunky 分区预生成常用区域

## 已知限制

已知的上游 mixin ownership 和部分非致命数据/资源警告仍可能出现在日志中；本版没有通过删除 Radium 或内容模组来掩盖这些警告。correctness pass 表示没有声明的 unsafe-random、POI mismatch、CME、fatal/crash 信号，且进程和世界证据完整，不表示日志完全没有 `[ERROR]` 行。

## 回滚

2.4.7 仍是指定的回退版本。若 2.4.8 出现严重问题，请先保留 `logs/latest.log` 与 `crash-reports/`，再回退到 2.4.7。

注意：本机 `release/` 目录下的 2.4.7 产物已于 2026-07-17 的旧包清理中删除，回退前需要先从你自己的发布渠道或备份重新取得 2.4.7 安装包。
