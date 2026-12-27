# Pantry Pounce — 食物櫃大作戰

原創 3D 卡通貓鼠追逐遊戲。支援單人 AI 練習、2–8 人連線、房間邀請連結、手機觸控與鍵盤。

## 遊戲規則

- 鼠鼠：收集廚房中的起司，團隊達到 18 塊即可獲勝。
- 貓咪：追趕鼠鼠，團隊抓包 10 次即可獲勝。被抓到的鼠鼠會傳送到安全位置並暫時無敵。
- 每回合 90 秒；時間到比較各隊的目標完成比例。
- WASD 或方向鍵移動，Shift / 空白鍵衝刺，手機使用畫面方向鍵與衝刺鍵。
- 房主建立房間後分享邀請連結；需兩種角色皆有人才能開始。

## 本機開發

需要 Node.js 26.15.1 LTS。

```sh
npm ci
npm test
npm run dev        # Vite 單人練習
npm run dev:online # 本機 Worker + Durable Object + 多人 WebSocket
```

## Cloudflare 部署

目標 Worker：`pantry-pounce`。建議自訂網域：`pantry-pounce.shworks.app`（需由網域擁有者實際綁定）。

本專案使用 Workers Static Assets 與 Durable Objects（SQLite migration）。不要只部署靜態 Pages，否則線上房間功能無法使用。

Cloudflare Workers 的 Git 整合設定：

- Repository: `shcopy/pantry-pounce`
- Production branch: `main`
- Root directory: repository root
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Node 版本: 26.15.1 LTS

若改用 CLI：

```sh
npx wrangler login
npm run deploy
```

Cloudflare Dashboard 的 Workers & Pages 中，選擇 pantry-pounce Worker → Settings → Domains & Routes → Custom Domain，綁定已確認的網域。不要把 Cloudflare API Token 提交到 GitHub。

部署後可開啟 `/api/health` 檢查 Worker，並用兩個瀏覽器分別選貓與鼠加入同一房間測試。

## 架構

- Three.js：原創程序化 3D 場景、角色模型與渲染。
- Vite：前端打包。
- Cloudflare Workers：靜態資源及線上連線入口。
- Durable Objects：每個房間獨立 WebSocket、伺服器權威遊戲狀態、輸入限制、房主與人數管理。
- Node test：核心遊戲邏輯測試。

目前為 MVP：房間狀態在記憶體內，連線中斷需重新加入；沒有長期帳號、跨房間排行榜或配對服務。連線房間採活躍計時，正式多人營運前應做負載測試與成本評估。
