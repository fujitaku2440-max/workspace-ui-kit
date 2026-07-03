"use client";

import { Settings } from "lucide-react";

import { type Department } from "@/lib/schema";
import { PROPOSAL_STORAGE_LABELS } from "@/lib/labels";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SettingsDialogContent } from "@/components/workspace/SettingsDialog";
import { Chapter8VisibilityToggle } from "@/components/workspace/Chapter8VisibilityToggle";
import { ScopeVariantToggle } from "@/components/workspace/ScopeVariantToggle";
import { type ScopeVariant } from "@/lib/schema";

type RecruitmentGlobalHeaderProps = {
  variant: "recruitment";
  departmentTitle: string;
  positionTitle: string;
  candidateName: string;
  departments: Department[];
  onAddDepartment: (name: string) => void;
  onDeleteDepartment: (deptId: string) => void;
};

type ProposalGlobalHeaderProps = {
  variant: "proposal";
  workspaceName: string;
  clientName: string;
  pageLabel: string;
  scopeVariant: ScopeVariant;
  onScopeVariantChange: (variant: ScopeVariant) => void;
  includeChapter8: boolean;
  onIncludeChapter8Change: (included: boolean) => void;
  isDirty?: boolean;
  isSaving?: boolean;
  onSave?: () => void;
  onNewProposal?: () => void;
};

export type GlobalHeaderProps =
  | RecruitmentGlobalHeaderProps
  | ProposalGlobalHeaderProps;

export function GlobalHeader(props: GlobalHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-background px-3">
      <Breadcrumb
        className="min-w-0 flex-1 overflow-hidden"
        aria-label="パンくず"
      >
        {props.variant === "proposal" ? (
          <BreadcrumbList className="flex-nowrap text-[11px]">
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink>{props.workspaceName}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink>{props.clientName}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate font-medium">
                {props.pageLabel}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        ) : (
          <BreadcrumbList className="flex-nowrap text-[11px]">
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink>{props.departmentTitle}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink>{props.positionTitle}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate font-medium">
                {props.candidateName}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        )}
      </Breadcrumb>

      {props.variant === "proposal" ? (
        <div className="flex shrink-0 items-center gap-3">
          {props.isDirty ? (
            <span className="hidden text-[10px] text-muted-foreground sm:inline">
              {PROPOSAL_STORAGE_LABELS.unsaved}
            </span>
          ) : null}
          <ScopeVariantToggle
            value={props.scopeVariant}
            onChange={props.onScopeVariantChange}
          />
          <Chapter8VisibilityToggle
            included={props.includeChapter8}
            onChange={props.onIncludeChapter8Change}
          />
          {props.onNewProposal ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={props.onNewProposal}
            >
              {PROPOSAL_STORAGE_LABELS.newProposalButton}
            </Button>
          ) : null}
          {props.onSave ? (
            <Button
              type="button"
              variant={props.isDirty ? "default" : "outline"}
              size="sm"
              disabled={props.isSaving || !props.isDirty}
              onClick={props.onSave}
            >
              {props.isSaving
                ? PROPOSAL_STORAGE_LABELS.saving
                : PROPOSAL_STORAGE_LABELS.save}
            </Button>
          ) : null}
        </div>
      ) : null}

      {props.variant === "recruitment" ? (
        <Dialog>
          <Tooltip>
            <TooltipTrigger
              render={
                <DialogTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label="ワークスペース設定"
                    >
                      <Settings />
                    </Button>
                  }
                />
              }
            />
            <TooltipContent side="bottom">ワークスペース設定</TooltipContent>
          </Tooltip>
          <SettingsDialogContent
            departments={props.departments}
            onAddDepartment={props.onAddDepartment}
            onDeleteDepartment={props.onDeleteDepartment}
          />
        </Dialog>
      ) : null}
    </header>
  );
}
