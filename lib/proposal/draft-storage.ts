/** localStorage: 最後に開いた案件 ID（ファイル名）。 */
export const LAST_PROPOSAL_ID_KEY = "proposal:lastOpenedId";

/** localStorage: 案件ごとの下書き。`${PROPOSAL_DRAFT_KEY_PREFIX}${proposalId}` */
export const PROPOSAL_DRAFT_KEY_PREFIX = "proposal:draft:";

export function proposalDraftKey(proposalId: string): string {
  return `${PROPOSAL_DRAFT_KEY_PREFIX}${proposalId}`;
}

export const PROPOSAL_DRAFT_DEBOUNCE_MS = 3000;
