"use client";

import { useEffect, useRef } from "react";

import {
  LAST_PROPOSAL_ID_KEY,
  PROPOSAL_DRAFT_DEBOUNCE_MS,
  proposalDraftKey,
} from "@/lib/proposal/draft-storage";
import { serializeProposalDocument } from "@/lib/proposal/file-mapper";
import { type ProposalDocument } from "@/lib/schema";

/** 3 秒 debounce で localStorage に下書きを退避する。 */
export function useProposalDraft(
  proposalId: string,
  proposal: ProposalDocument,
  enabled: boolean,
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled || !proposalId) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      try {
        localStorage.setItem(
          proposalDraftKey(proposalId),
          serializeProposalDocument(proposal),
        );
      } catch {
        // localStorage 容量超過等は無視
      }
    }, PROPOSAL_DRAFT_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [proposal, proposalId, enabled]);
}

export function readProposalDraft(proposalId: string): ProposalDocument | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(proposalDraftKey(proposalId));
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    // 軽量検証: pages 配列があれば採用（詳細検証は Workspace 側 Zod 相当は省略）
    if (
      data &&
      typeof data === "object" &&
      "pages" in data &&
      Array.isArray((data as ProposalDocument).pages)
    ) {
      return data as ProposalDocument;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearProposalDraft(proposalId: string): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(proposalDraftKey(proposalId));
}

export function rememberLastProposalId(proposalId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(LAST_PROPOSAL_ID_KEY, proposalId);
}

export function readLastProposalId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(LAST_PROPOSAL_ID_KEY);
}
