# 観戦ログ | ArenaLog

Supabase(認証・データベース) + Vite/React + Vercel(ホスティング)構成の
観戦記録Webアプリです。

## 0. 前提

- Node.js がインストールされていること(https://nodejs.org からLTS版を入れればOK)
- GitHub / Vercel / Supabase のアカウントを作成済みであること

## 1. Supabase側の設定(2つ)

### 1-1. テーブルを作成する

1. Supabaseダッシュボード → 対象プロジェクト → 左メニュー「SQL Editor」
2. 「New query」を開き、このプロジェクト内の `supabase-schema.sql` の中身を
   すべて貼り付けて「Run」を実行

### 1-2. メールログインを有効にする

1. 左メニュー「Authentication」→「Providers」
2. 「Email」が有効になっていることを確認(デフォルトで有効なことが多いです)
3. 「Authentication」→「URL Configuration」の
   「Site URL」に、後述のVercelデプロイURL(例: https://your-app.vercel.app)を
   デプロイ後に設定してください(最初はいったん http://localhost:5173 のままでOK)

## 2. ローカルで動作確認する

このプロジェクトフォルダに移動して、以下を順番に実行してください。

```bash
npm install
npm run dev
```

ターミナルに表示される `http://localhost:5173` をブラウザで開き、
メールアドレスでログイン→届いたメールのリンクをクリックすると
アプリが使えます(`.env.local` に認証情報は設定済みです)。

## 3. GitHubにアップロードする

```bash
git init
git add .
git commit -m "first commit"
```

GitHubで新しいリポジトリ(例: arenalog-web)を作成し、画面の指示に従って
以下のようなコマンドで push します(実際のURLはGitHub側で表示されるものを使ってください)。

```bash
git remote add origin https://github.com/あなたのユーザー名/arenalog-web.git
git branch -M main
git push -u origin main
```

## 4. Vercelで公開する

1. Vercelダッシュボード →「Add New」→「Project」
2. 先ほどpushしたGitHubリポジトリを選んで「Import」
3. Framework Preset は自動で「Vite」になります(そのままでOK)
4. 「Environment Variables」に以下の2つを追加:
   - `VITE_SUPABASE_URL` = (SupabaseのProject URL)
   - `VITE_SUPABASE_ANON_KEY` = (Supabaseのanon public key)
5. 「Deploy」をクリック

数分でデプロイが完了し、`https://ランダムな名前.vercel.app` のようなURLが発行されます。

## 5. 最後の仕上げ

- 発行されたVercelのURLを、Supabaseの「Authentication → URL Configuration →
  Site URL」に設定し直してください(ログインメールのリンク先がこのURLになります)
- スマートフォンでそのURLを開き、ブラウザのメニューから
  「ホーム画面に追加」を選ぶと、アプリのアイコンのように使えます

## 補足

- 写真はブラウザ側で自動的に圧縮してから保存しています(1件あたり数百KB程度)
- SupabaseもVercelも無料枠の範囲で個人〜小規模公開用途なら十分に運用できます
- 利用者が増えて無料枠を超えそうな場合は、それぞれの料金ページで
  従量課金プランへの切り替えを検討してください
