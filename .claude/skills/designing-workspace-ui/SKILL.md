---
name: designing-workspace-ui
description: 企画書作成 3 ペインワークスペース（章立て・ページ内容編集・画面プレビュー）の UI 作業で、shadcn idiom に準拠したコード生成とデザイン規律を強制するスキル。「Pane を変えたい」「章を追加したい」「プレビューを直したい」「3A/3B を変えたい」「色を変えたい」「フォームを追加したい」「proposal.json の型を足したい」と依頼された際に使用する。次の場合は使用しない: components/ 配下を編集しない単純な質問・タイポ修正・README のみ・テストのみ・依存パッケージ更新・採用管理 legacy ファイルの機能追加。
---

# Designing Proposal Workspace UI

人事向け **企画書スライド** を編集する 3 ペインワークスペースの UI スキル。
`app/page.tsx` → `ProposalWorkspace` が画面の入口。採用管理 4 ペイン（`Workspace.tsx`）は参照専用（[references/recruitment-legacy.md](references/recruitment-legacy.md)）。

編集時は以下の 2 軸を **必ず両方** 適用する:

1. **shadcn idiom に従ってコード生成する** — base UI / semantic token / 親管理の余白
2. **SSoT を経由しないデザイン変更を拒否する** — トークン・部品・パターン・情報設計の不足は 4 分岐で診断し、ユーザーに確認する

CLAUDE.md の「コード生成ルール」を常時適用の禁止事項として参照する。

## レイアウト（3 ペイン）

```
<SidebarProvider>
┌─ Pane 1: OutlinePane（章立て） ─┬─ SidebarInset ─────────────────────┐
│  enabled なページのみツリー表示   │ GlobalHeader（パンくず + 案件トグル）│
│                                 │ ┌─ Pane 2 ─┬─ Pane 3 ────────────┐ │
│                                 │ │PageContent│ PagePreview（4:3）  │ │
└─────────────────────────────────┴─┴──────────┴──────────────────────┘
```

| ペイン | コンポーネント | 責務 |
|--------|----------------|------|
| Pane 1 | `OutlinePane.tsx` | 章立てツリー。`outlineGroup`（front/main/appendix）でグループ化。`enabled: false` は非表示 |
| Pane 2 | `PageContentPane.tsx` | 選択ページの **編集**。`layoutType` ごとに `Inline*` フィールドを出し分け |
| Pane 3 | `PagePreviewPane.tsx` | 選択ページの **読み取り専用プレビュー**。Pane 2 と同じ state を描画するだけ |

親 state は `ProposalWorkspace.tsx` が保持する。Pane 2 で編集 → Pane 3 がリアルタイム反映。**Pane 3 に編集 UI を置かない。**

## データ SSoT

| 層 | パス | 内容 |
|----|------|------|
| スキーマ | `lib/schema.ts` | `ProposalDocument` / `ProposalPage`（`layoutType` discriminated union） |
| 種データ | `data/proposal.json` | 案件サンプル（株式会社ABC） |
| ワークスペース名 | `data/workspace.json` | `name` / `icon`（Pane 1 ヘッダー・メタデータ） |
| ラベル | `lib/labels.ts` | `PAGE_CONTENT_LABELS` / `SCOPE_VARIANT_LABELS` / `CHAPTER8_VISIBILITY_LABELS` 等 |
| 更新ヘルパー | `lib/computed/proposal.ts` | `updatePageInDocument` / `setScopeVariantInDocument` / `setIncludeChapter8InDocument` |
| 章立て派生 | `lib/computed/outline.ts` | `groupEnabledPages` |

**データの流れ:** `data/proposal.json` → `app/page.tsx` で Zod parse → `ProposalWorkspace` に props → 編集は `proposal` state に反映。

### 案件レベルのフラグ

| フィールド | UI | 挙動 |
|------------|-----|------|
| `scopeVariant: "3a" \| "3b"` | `ScopeVariantToggle`（GlobalHeader） | 3a → `scope-3a` ページのみ enabled。3b → `scope-3b-*` のみ enabled |
| `includeChapter8: boolean` | `Chapter8VisibilityToggle`（GlobalHeader） | false → `layoutType: "checklist"`（章8）を disabled |

切替時に選択中ページが無効になる場合は `ProposalWorkspace` がフォールバック先へ `selectedPageId` を移す。

### ページ型（layoutType）

`ProposalPage` は `layoutType` で分岐する。Pane 2（編集）と Pane 3（プレビュー）の **両方** に同じ分岐を実装する。

| layoutType | 用途 |
|------------|------|
| `cover` | 表紙 |
| `toc` | 目次 |
| `empathy-a` | 章1 課題共感 |
| `freeform` | 章2 / 章6 / 付録 |
| `scope-3a` | 章3A Out/In |
| `scope-3b-overview` | 章3B-1 全体枠 |
| `scope-3b-phases` | 章3B-2 フェーズ表 |
| `alternatives-table` | 章4 |
| `estimate-3col` | 章5 |
| `pii-reference` | 個情別紙への1行参照 |
| `billing-change-2col` | 章7 |
| `checklist` | 章8 |

新しい `layoutType` を足すときは **schema → JSON → PageContentPane → PagePreviewPane** の順。1 ステップずつ。

### プレビュー設定

`proposal.preview`（MOL 準拠）:

- `aspectRatio: "4:3"`
- `primaryColor`（例 `#005395`）— プレビュー見出し・ライン・表ラベルに `style` で適用可（データ駆動のブランド色）
- `fontFamily`（例 `Meiryo UI`）— スライド枠に適用
- `footerConfidentiality` — フッタ `御社名｜社外秘`

UI トークン（`bg-card` / `text-muted-foreground` 等）は `app/globals.css` を優先。プレビュー内の案件ブランド色だけ `preview.primaryColor` を使う。

## 依存（視覚 SSoT）

- `app/globals.css` — デザイントークン（`@theme`）
- `components.json` — shadcn 設定（base / `render` API）
- `components/ui/` — shadcn 素体（編集可。方針は後述）
- `components/primitives/` — `InlineTextField` / `InlineTextareaField` / `InlineFieldRow` / `SectionLabel`
- `components/workspace/ProposalWorkspace.tsx` および `OutlinePane` / `PageContentPane` / `PagePreviewPane` — **本番 UI の SSoT**

`openspec/decision/` の ADR は採用管理向けが多い。企画書で矛盾したら **本スキルと実装が正**。ADR は参考程度。

## コード生成ルール

### 中心の禁止事項

| 禁止 | 正しい方法 |
|------|------------|
| `space-y-*` / `space-x-*` | `flex flex-col gap-*` / `flex gap-*` |
| `className` で色・フォントサイズ・ウェイトを上書き | variant / semantic token / CSS 変数 |
| 生の色クラス（`bg-blue-500` 等） | `bg-primary` 等（プレビューの `primaryColor` は例外） |
| `w-N h-N`（正方形時） | `size-N` |
| `asChild` | `render`（base UI） |
| shadcn 部品がある場面で自前 div | `Badge` / `Separator` / `Card` 等 |

**必ず暗記（base UI）:**

```tsx
// Incorrect
<DialogTrigger asChild>
  <Button variant="outline">設定</Button>
</DialogTrigger>

// Correct
<DialogTrigger render={<Button variant="outline" />}>設定</DialogTrigger>
```

詳細: [references/coding-rules.md](references/coding-rules.md)

### 2 ペイン編集の規律

**Pane 2 = 編集、Pane 3 = 読み取り専用。**

- プレビューに `Inline*` や `input` を置かない
- 派生 state を `useEffect` で Pane 2 から複製しない。親の `selectedPage` をそのまま渡す
- ページ切替時は `key={page.id}` でフォームをリマウント（`defaultValue` の Inline* が正しく追従）

### インライン編集プリミティブ

`components/primitives/` の `Inline*` を再利用する。新しい編集 UI の流派を増やさない。

**禁止:** 鉛筆アイコン式 / 「編集」ボタン式 / 編集専用モーダル（業務 Dialog・追加・削除は既存 `AddItemDialog` パターン踏襲で可）

**保存規約:**

- 1 行: Enter / blur で保存、Esc でキャンセル
- 複数行: **Cmd+Enter** で保存、Esc でキャンセル、blur で保存

### リスト項目の編集

箇条書き（Out/In、請求・変更、チェック項目）は `PageContentPane` の `StringListField` パターン（textarea・1 行 1 項目）を踏襲する。

### components/ui/ の編集方針

- OK: variant 追加、`globals.css` 変数参照、構造的スタイル変更
- NG: 呼び出し側での見た目打ち消し、部品の fork コピー

更新取り込み: `npx shadcn@latest add <component> --diff <file>`（`--overwrite` はユーザー明示許可なし禁止）

### 出力後セルフレビュー

1. 間隔は親の `gap-*` か？ 色は semantic token か？
2. `asChild` ではなく `render` か？
3. 企画書のペイン責務（Pane 3 非編集）を守っているか？
4. `layoutType` 分岐は Pane 2 / 3 の両方に必要か？

## SSoT エスカレーション規律

**SSoT を経由しない UI 変更は禁止。** 不足時は 4 分岐でユーザーに確認する。

### 作業前の確認（必ず実行）

```
SSoT 把握:
- [ ] app/globals.css を読み、既存の semantic token を列挙した
- [ ] components/ui/ を ls し、利用可能な shadcn 部品を列挙した
- [ ] components/primitives/ を ls し、Inline* 等を列挙した
- [ ] lib/schema.ts の ProposalPage / layoutType を確認した
- [ ] data/proposal.json のページ構成を確認した
- [ ] ProposalWorkspace / PageContentPane / PagePreviewPane の既存パターンを確認した
```

チェック完了前にコード生成を開始しない。

### 4 分岐の決定木

| 分岐 | 不足の例 |
|------|----------|
| 3a トークン | プレビュー用の新しい semantic 色が `globals.css` にない |
| 3b 部品 | 既存 shadcn / Inline* で表現できない入力形 |
| 3c パターン | 新 layoutType の編集・プレビュー規律が未定 |
| 3d 情報設計 | 章の階層・1 ページのフィールド・プレビュー形式が未定 |

**3d ではコードを書かない。** grill-me 相当の合意があるか確認する。

やってはいけないこと: 「採用管理ならこう」と独断でペインやフィールドを足す / 候補者・ステージの UI を企画書に戻す。

### エスカレーションのテンプレート

```
[診断]
何が足りない: <1 行>
分岐: 3a / 3b / 3c / 3d

[根拠]
本スキルの <規律> / shadcn idiom / 既存 layoutType

[提案]
案1: …（メリット / デメリット）
案2: …

[ユーザーへの質問]
どちらで進めますか？
```

## 実装の定番手順

大きな変更は **1 ステップずつ**。採用管理コード（`Workspace.tsx` 等）には手を入れない。

1. **データ** — `lib/schema.ts` + `data/proposal.json`
2. **Pane 1** — `OutlinePane.tsx`（章立て表示）
3. **Pane 2** — `PageContentPane.tsx`（`layoutType` 分岐に編集 UI 追加）
4. **Pane 3** — `PagePreviewPane.tsx`（同じ型の読み取り専用描画）
5. **配線** — `ProposalWorkspace.tsx`（state / ハンドラ）
6. **ラベル** — `lib/labels.ts`
7. **テスト** — `__tests__/proposal.test.ts` / `outline.test.ts`

案件トグル（3A/3B・章8）を増やすときは `lib/computed/proposal.ts` に集約し、`ProposalWorkspace` から呼ぶ。

## 角丸（border-radius）の階層ルール

1. **親 R ≧ 子 R**
2. **`bg-card` の島は原則 `rounded-lg`**（`Card` 本体は `rounded-xl` 例外）
3. **厳密な同心は不要** — 視覚的段差が分かればよい
4. **高密度 UI** — 島を `rounded-md` に下げてよいが、子にそれより大きい R を付けない

## React 19 ルール

- `useEffect` 内の同期 `setState` で props を複製しない
- ページ切替のリセットは `key={page.id}` でリマウント
- ユーザー操作はイベントハンドラに置く（Effect + フラグより直接 `onClick` / `onSave`）

## 採用管理 legacy について

`components/workspace/Workspace.tsx` 以下の採用管理コンポーネントと `data/candidates.json` は **参照専用**。
企画書 UI の変更では触らない。詳細は [references/recruitment-legacy.md](references/recruitment-legacy.md)。
