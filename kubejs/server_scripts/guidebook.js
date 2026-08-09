// ==========================================================================
//  《探险纪元 · 冒险者手记》—— 首次进服自动赠送（Patchouli 外部手册）
//  手册以 Patchouli「外部书」形式随包内置于实例根目录（File 方式加载，所有内容同目录）：
//    patchouli_books/guide/book.json                         （书本定义，use_resource_pack=false）
//    patchouli_books/guide/en_us/categories/                 （分类）
//    patchouli_books/guide/en_us/entries/<分类>/             （条目/页面）
//  ★ 外部书的命名空间固定为 patchouli，故书本 ID = patchouli:guide
//  赠送物品 = patchouli:guide_book + NBT{patchouli:book:"patchouli:guide"}
// ==========================================================================

PlayerEvents.loggedIn(event => {
  const p = event.player
  // 用玩家持久化数据做“仅首次”标记（写入玩家存档，跨重连/死亡保留）
  const data = p.persistentData
  if (data.getBoolean('adventureGuideGiven')) return
  data.putBoolean('adventureGuideGiven', true)

  // 原版 give 指令发书（附 Patchouli 书本 NBT），兼容性最稳
  event.server.runCommandSilent('give ' + p.username + ' patchouli:guide_book{"patchouli:book":"patchouli:guide"}')

  p.tell(Text.gold('《探险纪元 · 冒险者手记》已放入你的背包 —— 翻开它，开始这场旅程。'))
  p.tell(Text.gray('（死亡不掉落，手册不会丢失；若误删可用指令 /give @s patchouli:guide_book{"patchouli:book":"patchouli:guide"} 补发。）'))
})
