"use client";

import { useCallback, useEffect, useState, startTransition } from "react";

import { ProposalWorkspace } from "@/components/workspace/ProposalWorkspace";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  clearProposalDraft,
  readLastProposalId,
  readProposalDraft,
  rememberLastProposalId,
} from "@/hooks/useProposalDraft";
import { serializeProposalDocument } from "@/lib/proposal/file-mapper";
import { PROPOSAL_STORAGE_LABELS } from "@/lib/labels";
import { type ProposalListItem } from "@/lib/proposal/types";
import { type ProposalDocument } from "@/lib/schema";

type WorkspaceMeta = { name: string; icon: string };

type LoadedProposal = {
  id: string;
  document: ProposalDocument;
};

type LoaderPhase =
  | { kind: "loading" }
  | { kind: "new" }
  | { kind: "ready"; proposal: LoadedProposal }
  | { kind: "error"; message: string };

export function ProposalWorkspaceLoader({
  workspace,
  demoMode = false,
}: {
  workspace: WorkspaceMeta;
  demoMode?: boolean;
}) {
  const [phase, setPhase] = useState<LoaderPhase>({ kind: "loading" });
  const [clientNameInput, setClientNameInput] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);
  const [existingProposals, setExistingProposals] = useState<ProposalListItem[]>(
    [],
  );
  const [conflictSuggested, setConflictSuggested] = useState<string | null>(
    null,
  );
  const [pendingCreateName, setPendingCreateName] = useState("");
  const [draftRestore, setDraftRestore] = useState<{
    proposal: LoadedProposal;
    draft: ProposalDocument;
  } | null>(null);
  const [resolvedDocument, setResolvedDocument] =
    useState<ProposalDocument | null>(null);

  const openProposal = useCallback(
    (loaded: LoadedProposal) => {
      if (!demoMode) {
        rememberLastProposalId(loaded.id);
        const draft = readProposalDraft(loaded.id);
        startTransition(() => {
          if (
            draft &&
            serializeProposalDocument(draft) !==
              serializeProposalDocument(loaded.document)
          ) {
            setDraftRestore({ proposal: loaded, draft });
            return;
          }
          setPhase({ kind: "ready", proposal: loaded });
        });
        return;
      }

      startTransition(() => {
        setPhase({ kind: "ready", proposal: loaded });
      });
    },
    [demoMode],
  );

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      let response = await fetch("/api/proposals/current");
      if (cancelled) return;

      if (response.ok) {
        const data = (await response.json()) as LoadedProposal;
        openProposal(data);
        return;
      }

      if (demoMode) {
        startTransition(() => {
          setPhase({
            kind: "error",
            message: PROPOSAL_STORAGE_LABELS.loadError,
          });
        });
        return;
      }

      const lastId = readLastProposalId();
      if (lastId) {
        response = await fetch(
          `/api/proposals/current?lastOpenedId=${encodeURIComponent(lastId)}`,
        );
        if (cancelled) return;
        if (response.ok) {
          const data = (await response.json()) as LoadedProposal;
          openProposal(data);
          return;
        }
      }

      startTransition(() => {
        setPhase({ kind: "new" });
      });
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [demoMode, openProposal]);

  useEffect(() => {
    if (phase.kind !== "new") return;

    let cancelled = false;

    async function loadExistingProposals() {
      const response = await fetch("/api/proposals");
      if (cancelled || !response.ok) return;
      const data = (await response.json()) as { items: ProposalListItem[] };
      setExistingProposals(data.items);
    }

    void loadExistingProposals();
    return () => {
      cancelled = true;
    };
  }, [phase]);

  const loadExistingProposal = useCallback(
    async (id: string) => {
      setCreateError(null);
      const response = await fetch(
        `/api/proposals/${encodeURIComponent(id)}`,
      );
      if (!response.ok) {
        setCreateError(PROPOSAL_STORAGE_LABELS.loadError);
        return;
      }
      openProposal((await response.json()) as LoadedProposal);
    },
    [openProposal],
  );

  const retryLoad = useCallback(async () => {
    setPhase({ kind: "loading" });
    let response = await fetch("/api/proposals/current");
    if (response.ok) {
      openProposal((await response.json()) as LoadedProposal);
      return;
    }
    if (demoMode) {
      setPhase({
        kind: "error",
        message: PROPOSAL_STORAGE_LABELS.loadError,
      });
      return;
    }
    const lastId = readLastProposalId();
    if (lastId) {
      response = await fetch(
        `/api/proposals/current?lastOpenedId=${encodeURIComponent(lastId)}`,
      );
      if (response.ok) {
        openProposal((await response.json()) as LoadedProposal);
        return;
      }
    }
    setPhase({ kind: "new" });
  }, [demoMode, openProposal]);

  const createProposal = useCallback(
    async (clientName: string, filenameOverride?: string) => {
      setCreateError(null);
      const response = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, filenameOverride }),
      });

      if (response.status === 409) {
        const conflict = (await response.json()) as {
          suggestedFilename: string;
        };
        setPendingCreateName(clientName);
        setConflictSuggested(conflict.suggestedFilename);
        return;
      }

      if (!response.ok) {
        setCreateError(PROPOSAL_STORAGE_LABELS.loadError);
        setPhase({ kind: "new" });
        return;
      }

      const data = (await response.json()) as LoadedProposal;
      setCreateError(null);
      setConflictSuggested(null);
      setPendingCreateName("");
      openProposal(data);
    },
    [openProposal],
  );

  const handleNewSubmit = () => {
    void createProposal(clientNameInput.trim() || "新規案件");
  };

  const handleConflictConfirm = () => {
    if (conflictSuggested) {
      void createProposal(pendingCreateName, conflictSuggested);
    }
  };

  const handleDraftRestore = () => {
    if (!draftRestore) return;
    setResolvedDocument(draftRestore.draft);
    setPhase({
      kind: "ready",
      proposal: { id: draftRestore.proposal.id, document: draftRestore.draft },
    });
    setDraftRestore(null);
  };

  const handleDraftDiscard = () => {
    if (!draftRestore) return;
    clearProposalDraft(draftRestore.proposal.id);
    setPhase({ kind: "ready", proposal: draftRestore.proposal });
    setDraftRestore(null);
  };

  const handleRequestNewProposal = useCallback(() => {
    setClientNameInput("");
    setCreateError(null);
    setResolvedDocument(null);
    setConflictSuggested(null);
    setPendingCreateName("");
    setPhase({ kind: "new" });
  }, []);

  if (phase.kind === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <p className="text-sm text-destructive">{phase.message}</p>
        <Button type="button" onClick={() => void retryLoad()}>
          再読み込み
        </Button>
      </div>
    );
  }

  if (phase.kind === "ready") {
    return (
      <ProposalWorkspace
        key={`${phase.proposal.id}-${resolvedDocument ? "draft" : "clean"}`}
        proposalId={phase.proposal.id}
        initialProposal={resolvedDocument ?? phase.proposal.document}
        workspace={workspace}
        demoMode={demoMode}
        onNewProposal={demoMode ? undefined : handleRequestNewProposal}
      />
    );
  }

  if (phase.kind === "new") {
    return (
      <>
        <div className="flex min-h-screen items-center justify-center p-6">
          <div className="flex w-full max-w-lg flex-col gap-6">
            {existingProposals.length > 0 ? (
              <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-6 shadow-sm">
                <h2 className="text-lg font-semibold">
                  {PROPOSAL_STORAGE_LABELS.existingProposalsTitle}
                </h2>
                <div className="flex flex-col gap-2">
                  {existingProposals.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border p-3"
                    >
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate font-medium">
                          {item.clientName}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {item.proposalDate}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void loadExistingProposal(item.id)}
                      >
                        {PROPOSAL_STORAGE_LABELS.openProposal}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6 shadow-sm">
              <div className="flex flex-col gap-1">
                <h1 className="text-lg font-semibold">
                  {PROPOSAL_STORAGE_LABELS.newProposalTitle}
                </h1>
                <p className="text-sm text-muted-foreground">
                  御社名を入力すると、テンプレートから新規案件ファイルを作成します。
                </p>
              </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-client-name">
                {PROPOSAL_STORAGE_LABELS.newProposalClientName}
              </Label>
              <Input
                id="new-client-name"
                value={clientNameInput}
                onChange={(event) => setClientNameInput(event.target.value)}
                placeholder="株式会社ABC"
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleNewSubmit();
                }}
              />
            </div>
            {createError ? (
              <p className="text-sm text-destructive">{createError}</p>
            ) : null}
            <Button type="button" onClick={handleNewSubmit}>
              {PROPOSAL_STORAGE_LABELS.newProposalSubmit}
            </Button>
            </div>
          </div>
        </div>

        <Dialog open={conflictSuggested !== null}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {PROPOSAL_STORAGE_LABELS.filenameConflictTitle}
              </DialogTitle>
              <DialogDescription>
                {conflictSuggested
                  ? PROPOSAL_STORAGE_LABELS.filenameConflictBody(
                      conflictSuggested,
                    )
                  : null}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setConflictSuggested(null)}
              >
                {PROPOSAL_STORAGE_LABELS.newProposalCancel}
              </Button>
              <Button type="button" onClick={handleConflictConfirm}>
                {PROPOSAL_STORAGE_LABELS.filenameConflictConfirm}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        案件を読み込んでいます…
      </div>

      <Dialog open={conflictSuggested !== null}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {PROPOSAL_STORAGE_LABELS.filenameConflictTitle}
            </DialogTitle>
            <DialogDescription>
              {conflictSuggested
                ? PROPOSAL_STORAGE_LABELS.filenameConflictBody(
                    conflictSuggested,
                  )
                : null}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConflictSuggested(null)}
            >
              {PROPOSAL_STORAGE_LABELS.newProposalCancel}
            </Button>
            <Button type="button" onClick={handleConflictConfirm}>
              {PROPOSAL_STORAGE_LABELS.filenameConflictConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={draftRestore !== null}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{PROPOSAL_STORAGE_LABELS.draftRestoreTitle}</DialogTitle>
            <DialogDescription>
              {PROPOSAL_STORAGE_LABELS.draftRestoreBody}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleDraftDiscard}>
              {PROPOSAL_STORAGE_LABELS.draftRestoreDiscard}
            </Button>
            <Button type="button" onClick={handleDraftRestore}>
              {PROPOSAL_STORAGE_LABELS.draftRestoreConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
