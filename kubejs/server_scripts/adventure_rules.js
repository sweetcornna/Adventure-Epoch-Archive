// ==========================================================================
//  Adventure Pack — 在不给任何玩家 OP 的前提下强制核心规则
//  本 KubeJS 脚本是规则的【唯一】权威执行点：每次服务器加载与玩家进服都会执行。
//  （注：本整合包未内置 OpenLoader / Paxi，全局数据包无法自动注入；且原版数据包
//   也无法设置 gamerule，故不存在“datapack 双保险”，请勿依赖之。）
//
//  ★ 核心不变量（务必维护）：永远不要给普通玩家 OP / 权限等级 2 / 任何 /tp、/teleport、
//    /execute ... positioned/at 等可瞬移的指令别名，否则玩家可绕过 /tpa 实现快速旅行。
// ==========================================================================

ServerEvents.loaded(event => {
  // 死亡不掉落
  event.server.runCommandSilent('gamerule keepInventory true')
  event.server.runCommandSilent('gamerule doInsomnia true')
})

// 玩家进服时：再次强制死亡不掉落（防止运行中被改回），并提示规则
PlayerEvents.loggedIn(event => {
  const p = event.player
  // 双保险：每次有人进服都重新确保 keepInventory 为 true
  event.server.runCommandSilent('gamerule keepInventory true')

  p.tell(Text.gold('欢迎来到冒险整合包！'))
  p.tell(Text.gray('· 死亡不掉落 已开启，安心探险'))
  p.tell(Text.gray('· 传送：')
    .append(Text.aqua('/tpa <玩家名>'))
    .append(Text.gray(' 发起请求，对方 '))
    .append(Text.aqua('/tpaccept'))
    .append(Text.gray(' 接受')))
  p.tell(Text.gray('· 禁止作弊 · 无地图传送 · 无坐标传送'))
})

// 防御性自检：若日后误装了任何“传送锚点/快速旅行”类、或可给玩家提权的 mod，
// 启动时在日志高声警告（这些 mod 当前均未安装，仅作未来防回归提醒）。
ServerEvents.loaded(event => {
  // 1) 直接破坏“仅玩家间传送”的传送/快速旅行类
  const bannedTeleport = ['waystones', 'fwaystones', 'waystone', 'fasttravel', 'travelanchors',
                          'numina', 'rftools_teleport', 'enderchests', 'mob_grinding_utils_tp']
  // 2) 可授予权限等级 2 / 自定义 /tp 别名，从而间接绕过 /tpa 的权限/指令管理类
  const bannedPermission = ['luckperms', 'ftbranks', 'forgeessentials']
  bannedTeleport.forEach(id => {
    if (Platform.isLoaded(id)) {
      console.error('[Adventure Pack] 警告：检测到可能破坏“仅玩家间传送”规则的 mod: ' + id +
                    ' —— 请移除它，否则玩家可绕过 /tpa 进行快速旅行！')
    }
  })
  bannedPermission.forEach(id => {
    if (Platform.isLoaded(id)) {
      console.error('[Adventure Pack] 警告：检测到权限/指令管理 mod: ' + id +
                    ' —— 它可能给普通玩家授予权限等级 2 或 /tp 别名，请确认未给玩家开放任何瞬移指令！')
    }
  })
})
