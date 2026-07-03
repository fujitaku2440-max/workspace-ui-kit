# 採用管理ワークスペース（参照専用）

このリポジトリは **企画書作成 3 ペイン** が本番。以下は道A 雛形の参照実装であり、
`app/page.tsx` からは呼ばれない。UI 変更の SSoT ではない。

## 参照ファイル

| パス | 役割 |
|------|------|
| `components/workspace/Workspace.tsx` | 採用管理 4 ペイン親 |
| `components/workspace/PositionPane.tsx` | Pane 1 部署/ポジション |
| `components/workspace/CandidateListPane.tsx` | Pane 2 候補者リスト |
| `components/workspace/CandidateDashboardPane.tsx` | Pane 3 ダッシュボード |
| `components/workspace/CandidateDetailPane.tsx` | Pane 4 ステージ詳細 |
| `data/candidates.json` / `data/positions.json` | 採用管理種データ |

## 企画書への移植で再利用したパターン

- `Sidebar` + `SidebarProvider` による Pane 1 chrome
- `components/primitives/Inline*` による Type-direct 編集
- `ScrollArea` + `border-r` のペインシェル
- 親コンポーネントが state を保持し子に props で渡す

企画書実装で迷ったら **採用管理の構造を読むのは可**。ただし **採用管理の文言・ペイン数・データ型をそのまま戻さない**。
