# AI Coding Rules & Conventions (AGENTS.md)

## 1. UI/UX Design (Silver Design System)
- **Target**: 高齢者、ITに不慣れなユーザー。
- **Typography**: `text-xl` や `text-2xl` を多用し、標準サイズより大きくする。
- **Contrast**: `text-stone-800` など、目に優しくコントラストの高い配色を使用する。
- **Touch Targets**: ボタンや入力フォームはパディングを大きく取り（`p-4` 以上）、押し間違いを防ぐ。
- **Feedback**: 処理中や検索中は、必ずローディングアニメーションや明確なメッセージを表示する。

## 2. Frontend Development (React + Tailwind)
- **Framework**: React 19 + Vite.
- **Styling**: Tailwind CSS のユーティリティクラスのみを使用。カスタムCSSファイルは作成しない。
- **Icons**: `lucide-react` を使用。
- **State**: 複雑な状態管理は避け、コンポーネントを適切に分割してPropsで渡す。

## 3. Backend Development (Firebase Cloud Functions)
- **Language**: Node.js (TypeScript).
- **Concurrency**: 予約処理など、競合が発生しうる操作は必ず Firestore の `runTransaction` を使用し、ダブルブッキングを物理的に防ぐ。
- **Validation**: サーバーサイドで必ず入力値のバリデーションと認証チェック (`context.auth`) を行う。

## 4. Error Handling
- **Frontend**: エラー時は `alert` だけでなく、UI上にわかりやすいエラーメッセージ（赤色やオレンジ色）を表示する。
- **Backend**: `functions.https.HttpsError` を使用し、フロントエンドに適切なエラーステータスとメッセージを返す。
