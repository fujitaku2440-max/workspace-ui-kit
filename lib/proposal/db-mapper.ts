/**
 * Phase 2（Neon）向けマッパーのスタブ。
 *
 * 想定スキーマ:
 *   proposals — 案件メタ + preview 設定
 *   pages     — sort_index, layout_type, 共通列 + content JSONB
 *
 * FileRepository から移行するときは parseProposalJson の結果を
 * toDbRows / fromDbRows で変換する。
 */

import { type ProposalDocument } from "@/lib/schema";

export type ProposalDbRows = {
  proposal: Record<string, unknown>;
  pages: Record<string, unknown>[];
};

/** Phase 2（Neon）向けマッパーのスタブ。 */
export function proposalDocumentToDbRows(
  document: ProposalDocument,
): ProposalDbRows {
  void document;
  throw new Error("Phase 2: Neon 接続後に db-mapper を実装してください");
}

/** Phase 2（Neon）向けマッパーのスタブ。 */
export function dbRowsToProposalDocument(rows: ProposalDbRows): ProposalDocument {
  void rows;
  throw new Error("Phase 2: Neon 接続後に db-mapper を実装してください");
}
