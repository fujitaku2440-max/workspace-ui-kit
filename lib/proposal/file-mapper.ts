import {
  proposalDocumentSchema,
  type ProposalDocument,
} from "@/lib/schema";

/** JSON 文字列 → 検証済み ProposalDocument。 */
export function parseProposalJson(raw: string): ProposalDocument {
  const data: unknown = JSON.parse(raw);
  return proposalDocumentSchema.parse(data);
}

/** ProposalDocument → 保存用 JSON（読みやすいインデント付き）。 */
export function serializeProposalDocument(doc: ProposalDocument): string {
  return `${JSON.stringify(doc, null, 2)}\n`;
}

/** 生オブジェクト → ProposalDocument（テンプレ読込用）。 */
export function parseProposalUnknown(data: unknown): ProposalDocument {
  return proposalDocumentSchema.parse(data);
}
