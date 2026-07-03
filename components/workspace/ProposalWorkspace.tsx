"use client";

import { useState, useCallback, useMemo } from "react";

import {
  type ProposalDocument,
  type ProposalPage,
  type ScopeVariant,
} from "@/lib/schema";
import {
  defaultPageIdWhenChapter8Hidden,
  defaultScopePageId,
  setIncludeChapter8InDocument,
  setScopeVariantInDocument,
  shouldReselectOnChapter8Hide,
  shouldReselectOnScopeChange,
  updatePageInDocument,
} from "@/lib/computed/proposal";
import { serializeProposalDocument } from "@/lib/proposal/file-mapper";
import { PROPOSAL_STORAGE_LABELS } from "@/lib/labels";
import {
  clearProposalDraft,
  useProposalDraft,
} from "@/hooks/useProposalDraft";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { GlobalHeader } from "@/components/workspace/GlobalHeader";
import { OutlinePane } from "@/components/workspace/OutlinePane";
import { PageContentPane } from "@/components/workspace/PageContentPane";
import { PagePreviewPane } from "@/components/workspace/PagePreviewPane";
import { ProposalSidebarAutoExpand } from "@/components/workspace/ProposalSidebarAutoExpand";

type ProposalWorkspaceProps = {
  proposalId: string;
  initialProposal: ProposalDocument;
  workspace: { name: string; icon: string };
  demoMode?: boolean;
  onNewProposal?: () => void;
};

export function ProposalWorkspace({
  proposalId,
  initialProposal,
  workspace,
  demoMode = false,
  onNewProposal,
}: ProposalWorkspaceProps) {
  const [proposal, setProposal] = useState(initialProposal);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [newProposalConfirmOpen, setNewProposalConfirmOpen] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    serializeProposalDocument(initialProposal),
  );

  const [selectedPageId, setSelectedPageId] = useState(
    () => initialProposal.pages.find((page) => page.enabled)?.id ?? "",
  );

  const selectedPage = proposal.pages.find((page) => page.id === selectedPageId);

  const enabledProposalPages = useMemo(
    () => proposal.pages.filter((page) => page.enabled),
    [proposal.pages],
  );

  const isDirty = serializeProposalDocument(proposal) !== savedSnapshot;

  useProposalDraft(proposalId, proposal, !demoMode);

  const updateSelectedPage = useCallback(
    (updater: (page: ProposalPage) => ProposalPage) => {
      if (!selectedPageId) return;
      setProposal((current) =>
        updatePageInDocument(current, selectedPageId, updater),
      );
      setSaveError(null);
    },
    [selectedPageId],
  );

  const handleScopeVariantChange = useCallback(
    (variant: ScopeVariant) => {
      const needsReselect = shouldReselectOnScopeChange(
        proposal.pages,
        selectedPageId,
        variant,
      );
      const next = setScopeVariantInDocument(proposal, variant);
      setProposal(next);
      setSaveError(null);
      if (needsReselect) {
        const fallbackId = defaultScopePageId(next.pages, variant);
        if (fallbackId) setSelectedPageId(fallbackId);
      }
    },
    [proposal, selectedPageId],
  );

  const handleIncludeChapter8Change = useCallback(
    (include: boolean) => {
      const needsReselect =
        !include &&
        shouldReselectOnChapter8Hide(proposal.pages, selectedPageId);
      const next = setIncludeChapter8InDocument(proposal, include);
      setProposal(next);
      setSaveError(null);
      if (needsReselect) {
        const fallbackId = defaultPageIdWhenChapter8Hidden(next.pages);
        if (fallbackId) setSelectedPageId(fallbackId);
      }
    },
    [proposal, selectedPageId],
  );

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      const response = await fetch(
        `/api/proposals/${encodeURIComponent(proposalId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ document: proposal }),
        },
      );
      if (!response.ok) {
        throw new Error(PROPOSAL_STORAGE_LABELS.saveError);
      }
      setSavedSnapshot(serializeProposalDocument(proposal));
      clearProposalDraft(proposalId);
    } catch {
      setSaveError(PROPOSAL_STORAGE_LABELS.saveError);
    } finally {
      setIsSaving(false);
    }
  }, [proposal, proposalId]);

  const handleNewProposalClick = useCallback(() => {
    if (!onNewProposal) return;
    if (isDirty) {
      setNewProposalConfirmOpen(true);
      return;
    }
    onNewProposal();
  }, [isDirty, onNewProposal]);

  return (
    <SidebarProvider
      defaultOpen
      className="h-screen w-full overflow-hidden bg-background text-foreground"
    >
      <ProposalSidebarAutoExpand />
      <OutlinePane
        workspaceName={workspace.name}
        pages={proposal.pages}
        selectedPageId={selectedPageId}
        onSelectPage={setSelectedPageId}
      />
      <SidebarInset className="flex min-w-0 flex-col bg-background">
        <GlobalHeader
          variant="proposal"
          workspaceName={workspace.name}
          clientName={proposal.clientName}
          pageLabel={selectedPage?.outlineLabel ?? "ページ未選択"}
          scopeVariant={proposal.scopeVariant}
          onScopeVariantChange={handleScopeVariantChange}
          includeChapter8={proposal.includeChapter8}
          onIncludeChapter8Change={handleIncludeChapter8Change}
          isDirty={demoMode ? false : isDirty}
          isSaving={isSaving}
          onSave={
            demoMode
              ? undefined
              : () => {
                  void handleSave();
                }
          }
          onNewProposal={onNewProposal ? handleNewProposalClick : undefined}
        />
        {demoMode ? (
          <p className="shrink-0 border-b border-border bg-muted px-4 py-2 text-xs text-muted-foreground">
            {PROPOSAL_STORAGE_LABELS.demoBanner}
          </p>
        ) : null}
        <AlertDialog
          open={newProposalConfirmOpen}
          onOpenChange={setNewProposalConfirmOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {PROPOSAL_STORAGE_LABELS.newProposalLeaveTitle}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {PROPOSAL_STORAGE_LABELS.newProposalLeaveBody}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                {PROPOSAL_STORAGE_LABELS.newProposalCancel}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setNewProposalConfirmOpen(false);
                  onNewProposal?.();
                }}
              >
                {PROPOSAL_STORAGE_LABELS.newProposalLeaveConfirm}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {saveError ? (
          <p className="shrink-0 border-b border-border bg-destructive/10 px-4 py-2 text-xs text-destructive">
            {saveError}
          </p>
        ) : null}
        <div className="flex min-h-0 flex-1">
          <PageContentPane
            page={selectedPage}
            onUpdatePage={updateSelectedPage}
          />
          <PagePreviewPane
            page={selectedPage}
            preview={proposal.preview}
            clientName={proposal.clientName}
            enabledPages={enabledProposalPages}
          />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
