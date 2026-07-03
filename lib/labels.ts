/**
 * 雛形の表示文言（labels）。
 *
 * 業種を変える受講生は、このファイルの値を業種に合わせて書き換える。
 * 例: 学校なら EVALUATION_AXIS を「学力 / 思考力 / 表現力 / 主体性」に、
 *     STAGE_LABELS を「見学 / 体験授業 / 面接 / 契約」に変更する。
 *
 * 後フェーズの予定:
 *   - Phase C: 評価観点と選考ステージを Tagged Union 化したデータ駆動に
 *   - 現時点では key → 日本語ラベルの単純なマッピングとして持つ
 */

import { type AxisKey, type OutlineGroup, type StageKey } from "@/lib/schema";

// ===== 評価観点（4 軸固定、ADR-0005 §13 / design.md D57） =====
// この雛形は 実績 / 思考力 / コミュニケーション / カルチャーフィット の 4 軸を採用する

export const EVALUATION_AXIS: Record<AxisKey, string> = {
  achievements: "実績",
  thinkingAbility: "思考力",
  communication: "コミュニケーション",
  cultureFit: "カルチャーフィット",
} as const;

// Pane 2 のグループ見出しに出すステージ表示名（日本語）。
// `Scorecard.label` とは独立に持つ（候補者ごとの個別ラベルではなく、
// 列としてのステージ名なので Record で固定）。
export const STAGE_LABELS: Record<StageKey, string> = {
  screening: "書類選考",
  first: "一次面接",
  second: "二次面接",
  final: "最終面接",
};

// Pane 2 末尾の「アーカイブ済み」グループの見出しラベル。
// archived === true の候補者を束ねる仮想グループで、ステージとは直交した概念。
export const ARCHIVED_GROUP_LABEL = "アーカイブ済み";

// ===== 企画書 Pane 1 の章グループ見出し =====

export const OUTLINE_GROUP_LABELS: Record<OutlineGroup, string> = {
  front: "表紙・目次",
  main: "本編",
  appendix: "付録",
};

// ===== 企画書 Pane 2（ページ内容編集）のラベル =====

export const PAGE_CONTENT_LABELS = {
  paneTitle: "ページ内容",
  common: {
    outlineLabel: "章立て表示名",
    heading: "スライド見出し",
  },
  cover: {
    clientName: "御社名",
    title: "提案タイトル",
    proposalDate: "提案日",
    companyName: "自社名",
  },
  empathyA: {
    hypothesis: "御社の状況（仮説）",
    core: "提案の核",
    cta: "本日の合意事項（CTA）",
  },
  freeform: {
    body: "本文",
  },
  scope3a: {
    outItems: "対象外（Out）",
    inItems: "対象（In）",
  },
  scope3bOverview: {
    overallOut: "全体 Out",
    overallIn: "全体 In",
    note: "注釈",
  },
  scope3bPhases: {
    note: "注釈",
  },
  alternativesTable: {
    footnote: "脚注",
  },
  estimate3col: {
    statusQuoNote: "現状維持",
    commonNote: "共通注釈",
  },
  piiReference: {
    text: "参照文",
  },
  billingChange2col: {
    billingItems: "請求",
    changeMgmtItems: "変更管理",
  },
  checklist: {
    items: "チェック項目",
    footnote: "脚注",
  },
  toc: {
    note: "注釈",
  },
} as const;

export const SCOPE_VARIANT_LABELS = {
  control: "章3スコープ",
  "3a": "3A 単一",
  "3b": "3B フェーズ",
} as const;

export const CHAPTER8_VISIBILITY_LABELS = {
  control: "章8",
  show: "表示",
  hide: "非表示",
} as const;

export const PROPOSAL_STORAGE_LABELS = {
  save: "保存",
  saving: "保存中…",
  saved: "保存済み",
  unsaved: "未保存の変更あり",
  loadError: "案件の読み込みに失敗しました",
  saveError: "保存に失敗しました",
  newProposalTitle: "新規案件を作成",
  newProposalClientName: "御社名",
  newProposalSubmit: "作成",
  newProposalCancel: "キャンセル",
  newProposalButton: "新規案件",
  newProposalLeaveTitle: "新規案件を作成しますか？",
  newProposalLeaveBody:
    "未保存の変更があります。保存せずに新規案件画面へ移動します。下書きはブラウザに退避されています。",
  newProposalLeaveConfirm: "新規案件へ",
  filenameConflictTitle: "同名の案件ファイルがあります",
  filenameConflictBody: (suggested: string) =>
    `${suggested} で作成しますか？`,
  filenameConflictConfirm: "別名で作成",
  draftRestoreTitle: "下書きがあります",
  draftRestoreBody: "前回の編集内容を復元しますか？",
  draftRestoreConfirm: "復元する",
  draftRestoreDiscard: "破棄して続行",
  existingProposalsTitle: "保存済みの案件を開く",
  openProposal: "開く",
  demoBanner:
    "デモ表示モード — 変更は保存されません。編集・保存はローカル（npm run dev）で利用できます。",
  demoReadOnlyError: "デモモードでは保存できません",
} as const;

export const PAGE_PREVIEW_LABELS = {
  paneTitle: "画面プレビュー",
  empty: "左の章立てからページを選択してください。",
  coverFooter: "© Master of Life Co.,Ltd. All Rights Reserved.",
  tocAppendix: "付録",
} as const;

// ===== Pane 3 ダッシュボードのセクション見出し（ADR-0014） =====

export const PANE3_SECTION = {
  applicationInfo: "応募情報",
  recruitingConditions: "採用条件",
  screeningFlow: "選考フロー",
  screeningFlowDescription: "進捗と面接担当者のコメント",
} as const;

// ===== Pane 4 セクション id（ADR-0015 §19 でモード 1 廃止、m2 のみ） =====

export const PANE4_SECTION_IDS = {
  m2: {
    info: "pane4-m2-info",
    evaluation: "pane4-m2-evaluation",
    comment: "pane4-m2-comment",
    summary: "pane4-m2-summary",
    attachments: "pane4-m2-attachments",
  },
} as const;
