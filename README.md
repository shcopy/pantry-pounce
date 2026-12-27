# Pantry Pounce — 食物櫃大作戰（3D 開發版）

原創程序化卡通貓鼠追逐遊戲。3D 版採 feature/3d-game 預覽測試，驗收後合併 main 發布至既有正式站。

## v0.3.0-3d 更新

- 14 角色重新細化原創造型、配件、臉部與動作；加入眨眼、跑動、跳躍、衝刺尾跡與較近的角色預覽鏡頭。
- 四張地圖增加圓角家具、各自的背景裝飾與光影；新增小地圖與行動裝置 HUD 尺寸調整。若 WebGL 無法使用，會明確顯示相容俯視模式，遊戲規則與多人功能維持一致。
- Worker 遊戲進行時每 50 ms 更新狀態，非回合期間不持續廣播；輸入超過 850 ms 未更新則清除，必要陣營全數斷線則結束回合。
- 新增 Miniflare 實際 Worker / Durable Object WebSocket 八人測試，含房間隔離、滿房、房主權限與移轉、跳躍、移動、過期輸入保護、回合中拒絕加入；新增模型及動畫結構測試。

## v0.3.1-3d 更新

- 回合固定三分鐘；達成原本目標仍繼續得分，時間結束依陣營加權分數排名。
- 修正各地圖地板材質，增加場景外圍鋪面；鏡頭向場內平滑偏移，避免角色被 HUD 遮擋，支援跟隨／廣角切換。
- 童話動畫式場景美術：暖色調材質、柔和補光、程序化木紋／陶瓷／金屬／草地，並增加家具、木桶、冰箱、狗屋的立體細節。四圖分別呈現廚房磁磚、後院草地石徑、霓虹街巷鋪面、城堡木板與地毯，採獨立光影配色。
- 手機改用多向類比搖桿，支援斜向與速度控制、放開自動歸零，保留跳躍與衝刺。

## 玩法

- 三個陣營：鼠鼠收集起司、貓咪抓包、點心隊收集點心。180 秒到時以起司／18、抓包／10、點心／12 的加權分數比較排名，不提前結束。點心隊為選用陣營；線上開局至少一貓一鼠。
- 14 個原創可選角色，各有配色、配件、移動速度、跳躍高度與衝刺冷卻差異。
- 四張地圖：晨光廚房 54×40、陽光後院 64×48、霓虹小巷 60×36、地底起司堡 52×40。每張包含障礙、平台與獨立食物位置。
- WASD / 方向鍵移動、Shift 衝刺、空白鍵跳躍；手機使用多向類比搖桿及獨立跳躍與衝刺鍵。
- 單人模式配置 2 貓、4 鼠、2 點心隊（含玩家）；線上 WebSocket 房間最多八人，房主可在回合外選擇地圖。
- 三首原創配樂及跳躍、抓包、收集、衝刺音效。使用音量調整和靜音；第一次互動後播放，不在背景頁播放。

## 開發測試

使用 .nvmrc 指定的 Node 版本；本機與 CI 需一致。

測試涵蓋 包含計時、鏡頭與搖桿的自動測試案例（其中包含真正的 Miniflare Worker / Durable Object 多用戶 WebSocket 整合測試）。3D 網格結構與動畫數值具自動測試；實際 WebGL 顯示與手機手感仍需在部署後人工驗收。

```sh
npm ci
npm test
npm run dev
npm run dev:online
npm run build
```

## Cloudflare 正式站部署

- Repository: `shcopy/pantry-pounce`
- Production branch: `main`
- Preview branch: `feature/3d-game`
- Preview build command: `npm run build`
- Preview deploy command: `npx wrangler preview`（預覽房間使用獨立 Durable Object namespace）
- Worker name: `pantry-pounce`
- Root directory: repository root
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- 正式網址：`https://pantry-pounce.shworks.app/`

沿用既有正式 Worker 與自訂網域，先確認預覽測試與 CI，再發布 main。使用 Workers 靜態資源與 Durable Objects（SQLite migration），不要只部署靜態 Pages。部署完成後測試 `/api/health` 應回傳 `{"ok":true,"version":"0.3.1-3d"}`；再使用不同瀏覽器建立及加入同一房間、測試角色與手機畫面。

## 現階段限制

3D 媒體皆為原創程序化模型、原創生成音訊；未使用第三方卡通角色。碰撞採矩形高度平台近似，非完整剛體物理；不同角色主要以造型及移動屬性區分。AI 為局部避障與目標追逐，非完整導航網格。房間狀態保存在記憶體，尚未提供持久帳號、排行榜、斷線重連或大規模負載測試。
