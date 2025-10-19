# 急上昇YouTube動画探索サービス（MVP）

登録者数に対して再生数が異常に高い「伸びている動画」を発見し、今後バズりそうな動画を効率的に探せるWebサービスです。

## 主な機能

- **検索機能**: キーワード、期間、地域、表示件数を指定して動画を検索
- **スコア計算**: `再生数 ÷ 登録者数（最小1000）` で伸び率を計算し、スコアの高い順に表示
- **レスポンシブUI**: モバイル、タブレット、デスクトップに対応
- **ダークモード対応**: システム設定に応じて自動切り替え
- **キャッシュ機能**: 同じ検索条件の場合、5分間キャッシュされたデータを使用（API制限対策）

## 技術スタック

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **API**: YouTube Data API v3
- **Deployment**: Vercel（推奨）

## セットアップ手順

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd test5
```

### 2. 依存関係のインストール

```bash
npm install
```

### 3. YouTube API キーの取得

1. [Google Cloud Console](https://console.cloud.google.com/) にアクセス
2. 新しいプロジェクトを作成（または既存のプロジェクトを選択）
3. **APIs & Services** → **Library** から **YouTube Data API v3** を有効化
4. **APIs & Services** → **Credentials** から API キーを作成
5. API キーをコピー

### 4. 環境変数の設定

`.env.local` ファイルに YouTube API キーを設定します：

```bash
YOUTUBE_API_KEY=your_api_key_here
```

または `.env.local.example` をコピーして使用：

```bash
cp .env.local.example .env.local
# .env.local を編集して API キーを設定
```

### 5. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 にアクセスします。

## 使い方

1. **キーワード入力**（任意）: 検索したい動画のキーワードを入力
2. **期間選択**: 過去24時間 / 7日間 / 30日間から選択
3. **地域選択**: 日本 / アメリカ / イギリス / 韓国から選択
4. **表示件数**: 10〜50件の範囲でスライダーで調整
5. **検索ボタンをクリック**: 結果が表示されます

## スコア計算について

各動画のスコアは以下の式で計算されます：

```
スコア = 再生数 ÷ max(登録者数, 1000)
```

- **スコアが高い** = 登録者数に対して再生数が多い（バズっている可能性が高い）
- **最小値1000**: 登録者数が少ないチャンネルでも極端な値にならないよう調整

### スコアの目安

- **10以上**: 非常に高い伸び率（赤バッジ）
- **5〜10**: 高い伸び率（オレンジバッジ）
- **2〜5**: 中程度の伸び率（黄色バッジ）
- **2未満**: 通常の伸び率（緑バッジ）

## プロジェクト構造

```
test5/
├── app/
│   ├── api/
│   │   └── search/
│   │       └── route.ts          # YouTube API統合
│   ├── components/
│   │   ├── SearchForm.tsx        # 検索フォーム
│   │   └── VideoCard.tsx         # 動画カード
│   ├── lib/
│   │   └── cache.ts              # キャッシュ実装
│   ├── types/
│   │   └── youtube.ts            # TypeScript型定義
│   ├── globals.css               # グローバルスタイル
│   ├── layout.tsx                # ルートレイアウト
│   └── page.tsx                  # ホームページ
├── .env.local                    # 環境変数（Git管理外）
├── .env.local.example            # 環境変数のサンプル
└── package.json
```

## API制限について

YouTube Data API v3 には無料利用枠があります：

- **1日あたりの上限**: 10,000 ユニット
- **1回の検索コスト**: 約103ユニット（search + videos + channels）
- **キャッシュによる最適化**: 同じ検索条件は5分間キャッシュされます

1日あたり約97回の検索が可能です（キャッシュを考慮すればさらに多くの検索が可能）。

## ビルドとデプロイ

### ローカルビルド

```bash
npm run build
npm start
```

### Vercelへのデプロイ

1. [Vercel](https://vercel.com/) にアカウントを作成
2. プロジェクトをGitHubにプッシュ
3. Vercelで「New Project」を作成し、リポジトリを選択
4. 環境変数 `YOUTUBE_API_KEY` を設定
5. デプロイ

## 今後の拡張予定

MVPの範囲外ですが、以下の機能を追加予定：

- [ ] ユーザー認証（Auth.js）
- [ ] お気に入り動画の保存機能（Supabase）
- [ ] トレンド動画のダッシュボード
- [ ] 詳細なフィルタリングオプション
- [ ] 動画統計の可視化グラフ

## トラブルシューティング

### API キーエラー

```
YouTube API key is not configured
```

→ `.env.local` ファイルが正しく設定されているか確認してください。

### API制限エラー

```
YouTube Search API error: quotaExceeded
```

→ 1日のAPI制限に達しています。翌日までお待ちください。

### ビルドエラー

```bash
# キャッシュをクリアして再ビルド
rm -rf .next
npm run build
```

## ライセンス

MIT

## 作成者

Created with Next.js + YouTube Data API v3
