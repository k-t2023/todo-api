
# Todo API

## 概要

Node.jsとTypeScriptを使用したタスク管理用のREST APIです。

バックエンド開発の技術習得を目的とした学習用プロジェクトで、
REST APIの設計・実装、CRUD操作、バリデーション、
エラーハンドリングなどの学習を進めています。

## 使用技術

- Node.js
- TypeScript
- Node.js標準HTTPモジュール（node:http）
- npm
- tsx
- Git / GitHub
- MySQL 8.4
- mysql2
- Docker / Docker Compose
- Adminer

## 実装済み機能

- Todo一覧取得（MySQL）
- Todo新規登録（MySQL）
- Todo更新
- Todo削除
- 入力値のバリデーション
  - IDのチェック
  - タイトルの必須・型チェック
  - 完了状態（completed）の型チェック
- エラーハンドリング
  - 不正なJSONの検出
  - 存在しないTodoの検出
- 共通処理の実装
  - JSONレスポンスの返却
  - リクエストボディの取得
  - JSON解析
- データベース連携
  - MySQLからのTodo一覧取得
  - MySQLへのTodo新規登録
  - プレースホルダを使用したSQL実行
  - 自動採番されたIDの取得
  - Repositoryによるデータアクセス処理の分離
  - DB接続・SQL実行時のエラーハンドリング

※ 現在はTodo一覧取得・新規登録にMySQLを使用しています。
更新・削除はメモリ上で処理しているため、
これらの操作結果は一覧取得には反映されません。
また、MySQLに新規登録したTodoは現時点では更新・削除できません。
今後、すべてのCRUD処理をMySQLに統一する予定です。

## セットアップ・起動方法

### 1. リポジトリのクローン

```bash
git clone https://github.com/k-t2023/todo-api.git
cd todo-api
```

### 2. 依存パッケージのインストール

```bash
npm ci
```

### 3. 環境変数の設定

```bash
cp .env.example .env
```

.env ファイルを開き、MySQLのパスワードを設定します。

### 4. Dockerコンテナの起動

```bash
docker compose up -d
```

MySQLとAdminerが起動していることを確認します。

```bash
docker compose ps
```

### 5. データベースの初期設定

ブラウザでAdminerにアクセスします。

http://localhost:8080

以下の情報でログインします。

| 項目 | 設定値 |
| --- | --- |
| システム | MySQL |
| サーバ | mysql |
| ユーザ名 | todo_user |
| パスワード | .env の MYSQL_PASSWORD |
| データベース | todo_db |

初回環境構築時に、AdminerのSQLコマンドから
`sql/schema.sql` の内容を実行します。

※ 初期データの重複を防ぐため、SQLの実行は初回のみとします。

### 6. データベース接続テスト

```bash
npx tsx --env-file=.env test-db.ts
```

Todoの初期データがコンソールに表示されれば接続成功です。


### 7. サーバーの起動

```bash
npx tsx --env-file=.env server.ts
```

### 8. 動作確認

ブラウザで以下のURLにアクセスします。

http://localhost:3000

以下のJSONが表示されれば起動成功です。

```json
{
  "message": "Todo APIへようこそ!",
  "version": "1.0.0"
}
```

## APIエンドポイント一覧

| HTTPメソッド | エンドポイント | 処理内容 |
| --- | --- | --- |
| GET | / | APIの起動確認 |
| GET | /todos | Todo一覧取得 |
| POST | /todos | Todo新規登録 |
| PUT | /todos/:id | Todo更新 |
| DELETE | /todos/:id | Todo削除 |

### HTTPステータスコード

| ステータスコード | 内容 |
| --- | --- |
| 200 OK | 処理成功 |
| 201 Created | 新規登録成功 |
| 400 Bad Request | リクエスト内容が不正 |
| 404 Not Found | 指定されたTodoまたはエンドポイントが存在しない |
| 500 Internal Server Error | 予期しないエラー |

## APIの実行例

### Todo一覧取得（GET）

```bash
curl -i http://localhost:3000/todos
```

### Todo新規登録（POST）

```bash
curl -i -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"REST APIの勉強"}'
```

### Todo更新（PUT）

```bash
curl -i -X PUT http://localhost:3000/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"TypeScriptの勉強","completed":true}'
```

### Todo削除（DELETE）

```bash
curl -i -X DELETE http://localhost:3000/todos/1
```

### バリデーションエラーの確認

空白のタイトルを指定した場合

```bash
curl -i -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"   "}'
```

レスポンス（400 Bad Request）

```json
{
  "error": "タイトルは空でない文字列で入力してください"
}
```

## データベース接続に関する注意事項

- 現在はローカル開発環境を対象としています。
- データベースの接続情報は .env ファイルで管理しています。
- .env ファイルは Git の管理対象外としています。
- MySQLの認証時に `allowPublicKeyRetrieval: true` を
  設定していますが、ローカル開発環境に限定した設定です。
- 本番環境ではTLSによる暗号化通信など、
  安全な接続方法を使用する必要があります。
- REST APIのデータベース連携は段階的に進めており、
  現在はTodo一覧取得・新規登録がMySQLに対応しています。

## 今後の実装予定

## 今後の実装予定

- 既存コードのリファクタリング
  - 共通処理の整理
  - ファイル・ディレクトリ構成の見直し
- データベース連携
  - Todo更新処理のDB化
  - Todo削除処理のDB化
- 認証・認可機能の実装
- 自動テストの実装
- エラーハンドリングの改善
