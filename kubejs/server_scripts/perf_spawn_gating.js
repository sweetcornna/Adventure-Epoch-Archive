// ==========================================================================
//  性能 C1 — 重型自定义怪的距离/密度刷怪门控（廉价、行为温和）
//  与 2.0.8 已下调的刷怪【权重】互补：权重在各处稀释 roll；本脚本进一步
//  「离玩家太远不刷 + 同类局部过密不刷」，近处世界仍鲜活、远处更省 tick/内存。
//  全部事件驱动（CHECK_SPAWN），按类型注册（只对重型怪触发，原版/轻怪零开销）。
//  整段 try/catch 失败即放行（fail-open），绝不会卡住正常刷怪。API 已核实存在。
// ==========================================================================

const HEAVY_MOBS = [
  'whisperwoods:hidebehind',          // 每刻对玩家视线射线
  'whisperwoods:moth',                // 每刻扫描火把/光源
  'alexsmobs:elephant', 'alexsmobs:rhinoceros', 'alexsmobs:straddler', // 大体型寻路
  'born_in_chaos_v1:corpse_fly', 'born_in_chaos_v1:dread_hound',       // 飞行/快速寻路
  'soulsweapons:evil_forlorn', 'soulsweapons:withered_demon'           // 魂武自然强怪，近处保留、远处/聚团门控
]
const FAR_GATE_DIST = 64    // 离最近玩家 >64 格的自然刷怪一律拒绝（模拟距离 sim=6 ≈ 96 格）
const LOCAL_CAP_RADIUS = 24
const LOCAL_CAP_COUNT = 4   // 半径内同类已达此数 -> 拒绝（抗聚团）

HEAVY_MOBS.forEach(id => {
  EntityEvents.checkSpawn(id, event => {
    try {
      const lvl = event.level
      if (lvl.isClientSide) return
      // 只门控“自然刷怪”，不动刷怪笼/结构/指令刷出
      if (event.type && String(event.type) !== 'NATURAL') return

      // (1) 廉价距离门控（先做）
      const near = lvl.getNearestPlayer(event.x, event.y, event.z, FAR_GATE_DIST, false)
      if (!near) { event.cancel(); return }

      // (2) 同类局部密度上限（仅在通过距离门控后才扫描）
      let box = null
      try { box = event.entity.boundingBox.inflate(LOCAL_CAP_RADIUS) } catch (e) { box = null }
      if (box) {
        let cnt = 0
        lvl.getEntitiesWithin(box).forEach(e => { try { if (e.type === id) cnt++ } catch (e2) {} })
        if (cnt >= LOCAL_CAP_COUNT) { event.cancel(); return }
      }
    } catch (err) { /* fail-open: 出错则按原版正常刷怪 */ }
  })
})

console.info('[性能C1] 重型怪距离/密度刷怪门控已加载 (' + HEAVY_MOBS.length + ' 种)')
