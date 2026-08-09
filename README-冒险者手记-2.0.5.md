# 探险纪元 Adventure Epoch — 2.0.5：修正《冒险者手记》加载方式

> 本文件随包打包，安装后位于实例根目录，可随时删除。
> 2.0.5 修复了 2.0.4 中「手册显示无效/打不开」的问题，未改动任何玩法规则。

## 2.0.4 的问题（根因）
2.0.4 把 Patchouli 手册放在 KubeJS 的数据/资源包目录（`kubejs/data|assets/adventure/...`）。但经反编译核实：**Patchouli 的 `BookFolderLoader` 用 `java.io.File` 扫描实例根目录下的 `patchouli_books/` 外部文件夹，并不扫描 KubeJS 的数据包命名空间**，因此 `adventure:guide` 这本书从未被注册，赠送的书自然显示「无效」。

## 2.0.5 的修复
按 Patchouli 官方 1.20 升级指南，改用**外部书（External Book）**的正确结构，全部内容同目录直放（File 加载，无需资源包）：
```
patchouli_books/guide/book.json                 (use_resource_pack = false)
patchouli_books/guide/en_us/categories/*.json   (6 个分类)
patchouli_books/guide/en_us/entries/<分类>/*.json (15 个条目, 共 ~330 页)
```
- **外部书命名空间固定为 `patchouli`** → 书本 ID 变为 **`patchouli:guide`**。
- 分类引用同步改为 `patchouli:<分类>`。
- 首次赠送脚本 `kubejs/server_scripts/guidebook.js` 的 NBT 同步改为 `{patchouli:book:"patchouli:guide"}`。
- 已删除 2.0.4 遗留的、永远不会被扫描的 `kubejs/data|assets/adventure/...` 文件。

## 玩家须知
- **首次进入世界**会自动获得《探险纪元 · 冒险者手记》（死亡不掉落，不会丢）。
- 若误删或未出现，用指令补发：
  `/give @s patchouli:guide_book{"patchouli:book":"patchouli:guide"}`
- 包外另附完整长文版 `探险纪元-玩法指南.md`，便于在游戏外查阅。

## 新引入的风险
- 外部书是 Patchouli 官方支持的标准做法，加载稳定；首次进游戏请确认背包出现手记并能正常翻开。
- 已记「首次已发」标记，误删后不会自动补发，用上面的指令补即可。

---
*探险纪元 Adventure Epoch v2.0.5 — 仅修正手册加载方式，使其可正常打开；玩法规则与既有修复一律不变。*
