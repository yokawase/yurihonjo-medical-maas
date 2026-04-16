# Project Workflow (docs/WORKFLOW.md)

## 1. MVP Iteration Cycle (開発サイクル)
- **Step 1: 課題の定義**: ユーザー（家族、ケアマネ、事業者）のペインポイントを特定し、`DESIGN.md` に要件を追記する。
- **Step 2: UI/UX 設計**: 高齢者やITに不慣れなユーザーを想定した「シルバー・デザイン」で、Reactコンポーネントを実装する。
- **Step 3: バックエンド実装**: Firebase Cloud Functions と Firestore を使用し、安全なトランザクション処理とAPIを構築する。
- **Step 4: 動作確認**: `compile_applet` と `lint_applet` を実行し、ビルドエラーがないことを確認する。
- **Step 5: デプロイ**: GitHubへエクスポートし、GitHub Actions経由でGitHub Pagesに自動デプロイする。

## 2. Firebase Integration (Firebase連携手順)
- **Step 1**: `set_up_firebase` ツールを呼び出し、AI StudioとGoogle Cloudプロジェクトを連携させる。
- **Step 2**: `firebase-applet-config.json` が生成されたら、フロントエンドの初期化コード (`firebase.ts` など) に組み込む。
- **Step 3**: `firestore.rules` を更新し、`deploy_firebase` ツールでセキュリティルールを適用する。
- **Step 4**: Cloud Functions のデプロイは、別途Firebase CLIを使用して行う（AI Studio外での作業）。

## 3. GitHub Pages Deployment (GitHub Pagesへのデプロイ)
- **Step 1**: AI Studioのメニューから「Export to GitHub」を実行する。
- **Step 2**: GitHubリポジトリに `.github/workflows/deploy.yml` を作成し、`npm install` と `npm run build` を実行する設定を記述する。
- **Step 3**: GitHubリポジトリの Settings > Pages から、Source を "GitHub Actions" に変更する。
- **Step 4**: Actionsタブでデプロイの完了を確認し、発行されたURLにアクセスする。
