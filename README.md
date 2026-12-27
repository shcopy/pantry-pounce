# Pantry Pounce — 食物櫃大作戰（3D 開發版）

原創程序化卡通貓鼠追逐遊戲。此分支為獨立 3D 開發版，不覆蓋 main 或正式 Worker。

## 玩法

- 三個陣營：鼠鼠收集 18 塊起司、貓咪抓包 10 次、點心隊收集 12 個點心。90 秒到時比較目標完成比例。點心隊為選用陣營；線上開局至少一貓一鼠。
- 14 個原創可選角色，各有配色、配件、移動速度、跳躍高度與衝刺冷卻差異。
- 四張地圖：晨光廚房 54×40、陽光後院 64×48、霓虹小巷 60×36、地底起司堡 52×40。每張包含障礙、平台與獨立食物位置。
- WASD / 方向鍵移動、Shift 衝刺、空白鍵跳躍；手機有獨立跳躍與衝刺鍵。
- 單人模式配置 2 貓、4 鼠、2 點心隊（含玩家）；線上 WebSocket 房間最多八人，房主可在回合外選擇地圖。
- 三首原創配樂及跳躍、抓包、收集、衝刺音效。使用音量調整和靜音；第一次互動後播放，不在背景頁播放。

## 開發測試

使用 .nvmrc 指定的 Node 版本；本機與 CI 需一致。

```sh
npm ci
npm test
npm run dev
npm run dev:online
npm run build
```

## Cloudflare 獨立部署

- Repository: `shcopy/pantry-pounce`
- Production branch: `feature/3d-game`
- Worker name: `pantry-pounce-3d`
- Root directory: repository root
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- 建議自訂網域：`pantry-pounce-3d.shworks.app`（需網域擁有者實際綁定）

原版 `pantry-pounce.shworks.app` 與 main 保持不變。使用 Workers 靜態資源與 Durable Objects（SQLite migration），不要只部署靜態 Pages。部署完成後測試 `/api/health`、多個瀏覽器線上房間、行動裝置及音量。

## 現階段限制

3D 媒體皆為原創程序化模型、原創生成音訊；未使用第三方卡通角色。碰撞採矩形高度平台近似，非完整剛體物理；不同角色主要以造型及移動屬性區分。AI 為局部避障與目標追逐，非完整導航網格。房間狀態保存在記憶體，尚未提供持久帳號、排行榜、斷線重連或大規模負載測試。
