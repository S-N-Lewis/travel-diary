# Photo manifest — 澳新旅行日记 · 18 天

> 状态：照片尚未上传。本页是“每一天需要哪些照片”的清单，照片由 Sully 从 Google Photos 提供后，按下面的流程检查、去 EXIF、再发布。
> Status: photos not yet uploaded. This is the per-day shot list. Photos come from Sully's Google Photos and go live only after the checks below.

## 版式说明（编辑卷轴风 · 2026-12-09 重做）

- 网站是一篇可一直向下翻的旅行长卷：全屏暮色首屏 → 目录（18 章列表）→ 18 个章节依次展开。
- **封面（cover）**：每一天的第一张照片（`dayXX-01.jpg`）会铺满整张 16:9 封面，照片上叠加大字地名与拍点说明。请把当天最出片的一张放在第一位。
- **小图集**：当天的其余照片（`dayXX-02.jpg` 起）排成三列小图网格。
- 照片没到之前，封面和小图都是艺术化占位版（按地点配色的渐变 + 大字地名 + 拍点文字 + “照片待上传”），版式完整，不显空。
- 没有地图：路线体现在首屏的路线行与目录列表里；第 8 / 12 / 13 天（萤火虫洞、特卡波暗夜、库克山极光）是深色“夜之章”。

## 安全规则（硬性，缺一不可）

1. **先看后发**：每一张照片发布前必须用人眼看过内容，确认是风景/旅行照。
2. **绝不发布**：银行卡、身份证件、截屏、带密码/验证码/二维码的图、家里内景、带 IMEI / 序列号 / MAC 地址的设备屏幕。Drive 里已发现这类照片（卧室、厨房内景、一张显示 IMEI/序列号/MAC 的设备屏），一律排除。
3. **去 EXIF / GPS**：发布前必须清除全部 EXIF（尤其 GPS 位置、拍摄时间、设备信息）。推荐：
   `exiftool -all= photo.jpg`（保留文件本身），或 macOS 预览导出时不勾选位置信息。核查：`exiftool photo.jpg` 应看不到 GPS / 位置。
4. **只删已上线的**：Drive 原图只有在对应照片已在网站上验证可见后，才能删除（trash，可恢复）；一次只删已验证的那几张。本任务不删任何东西。
5. 文件放在 `photos/<day>/`，文件名 `day01-01.jpg` 这种格式，并在 `data/trip.json` 对应 day 的 `photos` 数组里登记 `{ "src": "photos/01/day01-01.jpg", "caption": "说明文字" }`。**第一张（`dayXX-01.jpg`）就是当天的杂志封面**，请放当天最出片的一张；其余的按顺序进小图集。照片文件缺失或损坏时，页面会自动回落显示占位图，不会破版。

## 每天需要的照片

| 天 | 日期 | 地点 | 建议拍点（见 data/trip.json 的 shots） | 张数建议 |
|---|---|---|---|---|
| D1 | 2026-07-29 | Sydney 悉尼 | 歌剧院+海港大桥日落、岩石区、屋顶夜景 | 3 |
| D2 | 2026-07-30 | Blue Mountains 蓝山 | 三姐妹峰、Scenic Railway、Leura 小镇 | 3 |
| D3 | 2026-07-31 | Sydney 悉尼 | 集市、QVB、海岸步道 / Icebergs 泳池 | 3 |
| D4 | 2026-08-01 | Melbourne 墨尔本 | 涂鸦巷、Flinders 车站、雅拉河 | 3 |
| D5 | 2026-08-02 | Phillip Island 菲利普岛 | 彩虹小屋、St Kilda 码头（企鹅归巢禁拍，只记文字） | 2 |
| D6 | 2026-08-03 | Melbourne 墨尔本 | 女王市场、州立图书馆穹顶、街头夜景 | 3 |
| D7 | 2026-08-04 | Queenstown 皇后镇 | 瓦卡蒂普湖、Fergburger、缆车日落全景 | 3 |
| D8 | 2026-08-05 | Te Anau 蒂阿瑙 | 湖畔、萤火虫洞（洞内禁拍）、星空/极光 | 2 |
| D9 | 2026-08-06 | Milford Sound 米尔福德峡湾 | Mitre Peak、瀑布群、Homer Tunnel 沿途 | 3 |
| D10 | 2026-08-07 | Wanaka 瓦纳卡 | 孤独的树、湖日落、Cromwell 酒庄 | 3 |
| D11 | 2026-08-08 | Dunedin 但尼丁 | 火车站、Baldwin St、奥塔哥半岛 | 3 |
| D12 | 2026-08-09 | Lake Tekapo 特卡波湖 | 普卡基湖、好牧羊人教堂、星空/银河 | 3 |
| D13 | 2026-08-10 | Aoraki / Mt Cook 库克山 | Hooker Valley 吊桥、库克山倒影、直升机冰川 | 3 |
| D14 | 2026-08-11 | Christchurch → Hamilton | 基督城植物园、Fairlie 肉派、哈密尔顿河畔 | 3 |
| D15 | 2026-08-12 | Hamilton 哈密尔顿 | 汉密尔顿花园日式/意大利园、怀卡托河 | 3 |
| D16 | 2026-08-13 | Hobbiton → Rotorua | 霍比屯、Te Puia 间歇泉、红杉林 | 3 |
| D17 | 2026-08-14 | Lake Taupo 陶波湖 | 汤加里罗雪山、Huka Falls、陶波湖日落 | 3 |
| D18 | 2026-08-15 | Auckland 奥克兰 | Sky Tower、Viaduct 港口 | 2 |

合计建议约 50 张。禁拍点（企鹅归巢、萤火虫洞内）只用文字记录，不放照片。
