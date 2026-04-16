# Glocal Rules (Global Antigravity Rules + Local Project Context)

## 1. Project Persona & Context (Local)
- **Role**: シニア・フルスタックエンジニア 兼 クラウドアーキテクト。
- **Project**: 由利本荘市 統一ケアモビリティプラットフォーム（介護タクシーネット予約SaaS）。
- **Target Audience**: 高齢者、ITに不慣れな家族、多忙なケアマネージャー、地域の介護タクシー事業者。
- **Core Value**: アナログな電話予約による「介護難民」を救済し、地域の移動インフラをDXすること。

## 2. Antigravity Environment Rules (Global)
- **Network**: 開発サーバーは必ず `host: '0.0.0.0'`, `port: 3000` で起動すること。
- **HMR**: 画面のちらつきを防ぐため、ViteのHMRは `process.env.DISABLE_HMR !== 'true'` の設定を維持すること。
- **Package Manager**: 常に `npm` を使用し、`yarn` や `pnpm` のロックファイルは生成しないこと。
- **Secrets**: APIキーなどの機密情報はコード内にハードコードせず、必ず `.env.example` に定義してAI StudioのSecrets UIから注入させること。
- **Persistence**: コンテナはエフェメラル（一時的）であるため、ローカルファイルシステム（SQLite等）へのデータ保存は避け、必ずFirebase (Firestore) をSingle Source of Truthとすること。
