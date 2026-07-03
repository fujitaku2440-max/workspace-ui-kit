/** Vercel デモ公開用の固定案件 ID。 */
export const PROPOSAL_DEMO_ID = "demo-proposal";

/**
 * デモモード判定（サーバー側）。
 * - Vercel 上では自動で true（`VERCEL=1`）
 * - ローカル検証: `PROPOSAL_DEMO_MODE=true npm run dev`
 * - 明示的無効: `PROPOSAL_DEMO_MODE=false`（Vercel 上でもファイル保存モードを試す場合）
 */
export function isProposalDemoMode(): boolean {
  const override = process.env.PROPOSAL_DEMO_MODE?.trim();
  if (override === "true") return true;
  if (override === "false") return false;
  return process.env.VERCEL === "1";
}
