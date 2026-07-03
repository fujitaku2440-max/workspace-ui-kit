"use client";

import { type ProposalPage } from "@/lib/schema";
import { PAGE_CONTENT_LABELS } from "@/lib/labels";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  InlineFieldRow,
  InlineTextField,
  InlineTextareaField,
  SectionLabel,
} from "@/components/primitives";

type PageContentPaneProps = {
  page: ProposalPage | undefined;
  onUpdatePage: (updater: (page: ProposalPage) => ProposalPage) => void;
};

function StringListField({
  items,
  ariaLabel,
  placeholder,
  onSave,
}: {
  items: string[];
  ariaLabel: string;
  placeholder?: string;
  onSave: (items: string[]) => void;
}) {
  return (
    <InlineTextareaField
      value={items.join("\n")}
      ariaLabel={ariaLabel}
      placeholder={placeholder ?? "1行に1項目"}
      onSave={(value) =>
        onSave(
          value
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line.length > 0),
        )
      }
    />
  );
}

function CommonMetaFields({
  page,
  onUpdatePage,
}: {
  page: ProposalPage;
  onUpdatePage: PageContentPaneProps["onUpdatePage"];
}) {
  const labels = PAGE_CONTENT_LABELS.common;

  return (
    <div className="flex flex-col gap-4">
      <SectionLabel>共通</SectionLabel>
      <dl className="flex flex-col gap-3">
        <InlineFieldRow label={labels.outlineLabel}>
          <InlineTextField
            value={page.outlineLabel}
            ariaLabel={labels.outlineLabel}
            onSave={(outlineLabel) =>
              onUpdatePage((current) => ({ ...current, outlineLabel }))
            }
          />
        </InlineFieldRow>
        <InlineFieldRow label={labels.heading}>
          <InlineTextField
            value={page.heading}
            ariaLabel={labels.heading}
            onSave={(heading) =>
              onUpdatePage((current) => ({ ...current, heading }))
            }
          />
        </InlineFieldRow>
      </dl>
    </div>
  );
}

function LayoutFields({
  page,
  onUpdatePage,
}: {
  page: ProposalPage;
  onUpdatePage: PageContentPaneProps["onUpdatePage"];
}) {
  switch (page.layoutType) {
    case "cover": {
      const labels = PAGE_CONTENT_LABELS.cover;
      return (
        <dl className="flex flex-col gap-3">
          <InlineFieldRow label={labels.clientName}>
            <InlineTextField
              value={page.clientName}
              ariaLabel={labels.clientName}
              onSave={(clientName) =>
                onUpdatePage((current) =>
                  current.layoutType === "cover"
                    ? { ...current, clientName }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.title}>
            <InlineTextField
              value={page.title}
              ariaLabel={labels.title}
              onSave={(title) =>
                onUpdatePage((current) =>
                  current.layoutType === "cover"
                    ? { ...current, title }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.proposalDate}>
            <InlineTextField
              value={page.proposalDate}
              ariaLabel={labels.proposalDate}
              onSave={(proposalDate) =>
                onUpdatePage((current) =>
                  current.layoutType === "cover"
                    ? { ...current, proposalDate }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.companyName}>
            <InlineTextField
              value={page.companyName}
              ariaLabel={labels.companyName}
              onSave={(companyName) =>
                onUpdatePage((current) =>
                  current.layoutType === "cover"
                    ? { ...current, companyName }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </dl>
      );
    }

    case "toc":
      return (
        <InlineFieldRow label={PAGE_CONTENT_LABELS.toc.note}>
          <InlineTextareaField
            value={page.note ?? ""}
            ariaLabel={PAGE_CONTENT_LABELS.toc.note}
            onSave={(note) =>
              onUpdatePage((current) =>
                current.layoutType === "toc" ? { ...current, note } : current,
              )
            }
          />
        </InlineFieldRow>
      );

    case "empathy-a": {
      const labels = PAGE_CONTENT_LABELS.empathyA;
      return (
        <dl className="flex flex-col gap-3">
          <InlineFieldRow label={labels.hypothesis}>
            <InlineTextField
              value={page.hypothesis}
              ariaLabel={labels.hypothesis}
              onSave={(hypothesis) =>
                onUpdatePage((current) =>
                  current.layoutType === "empathy-a"
                    ? { ...current, hypothesis }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.core}>
            <InlineTextField
              value={page.core}
              ariaLabel={labels.core}
              onSave={(core) =>
                onUpdatePage((current) =>
                  current.layoutType === "empathy-a"
                    ? { ...current, core }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.cta}>
            <InlineTextField
              value={page.cta}
              ariaLabel={labels.cta}
              onSave={(cta) =>
                onUpdatePage((current) =>
                  current.layoutType === "empathy-a"
                    ? { ...current, cta }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </dl>
      );
    }

    case "freeform":
      return (
        <InlineFieldRow label={PAGE_CONTENT_LABELS.freeform.body}>
          <InlineTextareaField
            value={page.body}
            ariaLabel={PAGE_CONTENT_LABELS.freeform.body}
            onSave={(body) =>
              onUpdatePage((current) =>
                current.layoutType === "freeform"
                  ? { ...current, body }
                  : current,
              )
            }
          />
        </InlineFieldRow>
      );

    case "scope-3a": {
      const labels = PAGE_CONTENT_LABELS.scope3a;
      return (
        <dl className="flex flex-col gap-3">
          <InlineFieldRow label={labels.outItems}>
            <StringListField
              items={page.outItems}
              ariaLabel={labels.outItems}
              onSave={(outItems) =>
                onUpdatePage((current) =>
                  current.layoutType === "scope-3a"
                    ? { ...current, outItems }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.inItems}>
            <StringListField
              items={page.inItems}
              ariaLabel={labels.inItems}
              onSave={(inItems) =>
                onUpdatePage((current) =>
                  current.layoutType === "scope-3a"
                    ? { ...current, inItems }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </dl>
      );
    }

    case "scope-3b-overview": {
      const labels = PAGE_CONTENT_LABELS.scope3bOverview;
      return (
        <dl className="flex flex-col gap-3">
          <InlineFieldRow label={labels.overallOut}>
            <InlineTextareaField
              value={page.overallOut}
              ariaLabel={labels.overallOut}
              onSave={(overallOut) =>
                onUpdatePage((current) =>
                  current.layoutType === "scope-3b-overview"
                    ? { ...current, overallOut }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.overallIn}>
            <InlineTextareaField
              value={page.overallIn}
              ariaLabel={labels.overallIn}
              onSave={(overallIn) =>
                onUpdatePage((current) =>
                  current.layoutType === "scope-3b-overview"
                    ? { ...current, overallIn }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.note}>
            <InlineTextareaField
              value={page.note ?? ""}
              ariaLabel={labels.note}
              onSave={(note) =>
                onUpdatePage((current) =>
                  current.layoutType === "scope-3b-overview"
                    ? { ...current, note }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </dl>
      );
    }

    case "scope-3b-phases":
      return (
        <div className="flex flex-col gap-4">
          {page.phases.map((phase, index) => (
            <div
              key={`${page.id}-phase-${index}`}
              className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3"
            >
              <SectionLabel>{phase.phase}</SectionLabel>
              <dl className="flex flex-col gap-3">
                <InlineFieldRow label="目的">
                  <InlineTextField
                    value={phase.purpose}
                    ariaLabel={`${phase.phase} 目的`}
                    onSave={(purpose) =>
                      onUpdatePage((current) => {
                        if (current.layoutType !== "scope-3b-phases") {
                          return current;
                        }
                        const phases = current.phases.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, purpose } : row,
                        );
                        return { ...current, phases };
                      })
                    }
                  />
                </InlineFieldRow>
                <InlineFieldRow label="成果物">
                  <InlineTextField
                    value={phase.deliverable}
                    ariaLabel={`${phase.phase} 成果物`}
                    onSave={(deliverable) =>
                      onUpdatePage((current) => {
                        if (current.layoutType !== "scope-3b-phases") {
                          return current;
                        }
                        const phases = current.phases.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, deliverable } : row,
                        );
                        return { ...current, phases };
                      })
                    }
                  />
                </InlineFieldRow>
                <InlineFieldRow label="期間">
                  <InlineTextField
                    value={phase.duration}
                    ariaLabel={`${phase.phase} 期間`}
                    onSave={(duration) =>
                      onUpdatePage((current) => {
                        if (current.layoutType !== "scope-3b-phases") {
                          return current;
                        }
                        const phases = current.phases.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, duration } : row,
                        );
                        return { ...current, phases };
                      })
                    }
                  />
                </InlineFieldRow>
                <InlineFieldRow label="単独契約">
                  <InlineTextField
                    value={phase.standaloneContract}
                    ariaLabel={`${phase.phase} 単独契約`}
                    onSave={(standaloneContract) =>
                      onUpdatePage((current) => {
                        if (current.layoutType !== "scope-3b-phases") {
                          return current;
                        }
                        const phases = current.phases.map((row, rowIndex) =>
                          rowIndex === index
                            ? { ...row, standaloneContract }
                            : row,
                        );
                        return { ...current, phases };
                      })
                    }
                  />
                </InlineFieldRow>
              </dl>
            </div>
          ))}
          <InlineFieldRow label={PAGE_CONTENT_LABELS.scope3bPhases.note}>
            <InlineTextareaField
              value={page.note ?? ""}
              ariaLabel={PAGE_CONTENT_LABELS.scope3bPhases.note}
              onSave={(note) =>
                onUpdatePage((current) =>
                  current.layoutType === "scope-3b-phases"
                    ? { ...current, note }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </div>
      );

    case "alternatives-table":
      return (
        <div className="flex flex-col gap-4">
          {page.rows.map((row, index) => (
            <div
              key={`${page.id}-alt-${index}`}
              className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3"
            >
              <SectionLabel>{row.label}</SectionLabel>
              <dl className="flex flex-col gap-3">
                <InlineFieldRow label="メリット">
                  <InlineTextareaField
                    value={row.merit}
                    ariaLabel={`${row.label} メリット`}
                    onSave={(merit) =>
                      onUpdatePage((current) => {
                        if (current.layoutType !== "alternatives-table") {
                          return current;
                        }
                        const rows = current.rows.map((item, rowIndex) =>
                          rowIndex === index ? { ...item, merit } : item,
                        );
                        return { ...current, rows };
                      })
                    }
                  />
                </InlineFieldRow>
                <InlineFieldRow label="デメリット">
                  <InlineTextareaField
                    value={row.demerit}
                    ariaLabel={`${row.label} デメリット`}
                    onSave={(demerit) =>
                      onUpdatePage((current) => {
                        if (current.layoutType !== "alternatives-table") {
                          return current;
                        }
                        const rows = current.rows.map((item, rowIndex) =>
                          rowIndex === index ? { ...item, demerit } : item,
                        );
                        return { ...current, rows };
                      })
                    }
                  />
                </InlineFieldRow>
                <InlineFieldRow label="向いている条件">
                  <InlineTextareaField
                    value={row.fitCondition}
                    ariaLabel={`${row.label} 向いている条件`}
                    onSave={(fitCondition) =>
                      onUpdatePage((current) => {
                        if (current.layoutType !== "alternatives-table") {
                          return current;
                        }
                        const rows = current.rows.map((item, rowIndex) =>
                          rowIndex === index ? { ...item, fitCondition } : item,
                        );
                        return { ...current, rows };
                      })
                    }
                  />
                </InlineFieldRow>
              </dl>
            </div>
          ))}
          <InlineFieldRow label={PAGE_CONTENT_LABELS.alternativesTable.footnote}>
            <InlineTextareaField
              value={page.footnote ?? ""}
              ariaLabel={PAGE_CONTENT_LABELS.alternativesTable.footnote}
              onSave={(footnote) =>
                onUpdatePage((current) =>
                  current.layoutType === "alternatives-table"
                    ? { ...current, footnote }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </div>
      );

    case "estimate-3col":
      return (
        <div className="flex flex-col gap-4">
          {page.options.map((option, index) => (
            <div
              key={`${page.id}-estimate-${index}`}
              className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3"
            >
              <SectionLabel>{option.name}</SectionLabel>
              <InlineFieldRow label="金額レンジ">
                <InlineTextareaField
                  value={option.amountRange}
                  ariaLabel={`${option.name} 金額レンジ`}
                  onSave={(amountRange) =>
                    onUpdatePage((current) => {
                      if (current.layoutType !== "estimate-3col") {
                        return current;
                      }
                      const options = current.options.map((item, rowIndex) =>
                        rowIndex === index ? { ...item, amountRange } : item,
                      );
                      return { ...current, options };
                    })
                  }
                />
              </InlineFieldRow>
            </div>
          ))}
          <InlineFieldRow label={PAGE_CONTENT_LABELS.estimate3col.statusQuoNote}>
            <InlineTextareaField
              value={page.statusQuoNote}
              ariaLabel={PAGE_CONTENT_LABELS.estimate3col.statusQuoNote}
              onSave={(statusQuoNote) =>
                onUpdatePage((current) =>
                  current.layoutType === "estimate-3col"
                    ? { ...current, statusQuoNote }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={PAGE_CONTENT_LABELS.estimate3col.commonNote}>
            <InlineTextareaField
              value={page.commonNote}
              ariaLabel={PAGE_CONTENT_LABELS.estimate3col.commonNote}
              onSave={(commonNote) =>
                onUpdatePage((current) =>
                  current.layoutType === "estimate-3col"
                    ? { ...current, commonNote }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </div>
      );

    case "pii-reference":
      return (
        <InlineFieldRow label={PAGE_CONTENT_LABELS.piiReference.text}>
          <InlineTextareaField
            value={page.text}
            ariaLabel={PAGE_CONTENT_LABELS.piiReference.text}
            onSave={(text) =>
              onUpdatePage((current) =>
                current.layoutType === "pii-reference"
                  ? { ...current, text }
                  : current,
              )
            }
          />
        </InlineFieldRow>
      );

    case "billing-change-2col": {
      const labels = PAGE_CONTENT_LABELS.billingChange2col;
      return (
        <dl className="flex flex-col gap-3">
          <InlineFieldRow label={labels.billingItems}>
            <StringListField
              items={page.billingItems}
              ariaLabel={labels.billingItems}
              onSave={(billingItems) =>
                onUpdatePage((current) =>
                  current.layoutType === "billing-change-2col"
                    ? { ...current, billingItems }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={labels.changeMgmtItems}>
            <StringListField
              items={page.changeMgmtItems}
              ariaLabel={labels.changeMgmtItems}
              onSave={(changeMgmtItems) =>
                onUpdatePage((current) =>
                  current.layoutType === "billing-change-2col"
                    ? { ...current, changeMgmtItems }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </dl>
      );
    }

    case "checklist":
      return (
        <dl className="flex flex-col gap-3">
          <InlineFieldRow label={PAGE_CONTENT_LABELS.checklist.items}>
            <StringListField
              items={page.items}
              ariaLabel={PAGE_CONTENT_LABELS.checklist.items}
              onSave={(items) =>
                onUpdatePage((current) =>
                  current.layoutType === "checklist"
                    ? { ...current, items }
                    : current,
                )
              }
            />
          </InlineFieldRow>
          <InlineFieldRow label={PAGE_CONTENT_LABELS.checklist.footnote}>
            <InlineTextareaField
              value={page.footnote ?? ""}
              ariaLabel={PAGE_CONTENT_LABELS.checklist.footnote}
              onSave={(footnote) =>
                onUpdatePage((current) =>
                  current.layoutType === "checklist"
                    ? { ...current, footnote }
                    : current,
                )
              }
            />
          </InlineFieldRow>
        </dl>
      );

    default: {
      const _exhaustive: never = page;
      return _exhaustive;
    }
  }
}

export function PageContentPane({ page, onUpdatePage }: PageContentPaneProps) {
  return (
    <section className="flex w-[360px] shrink-0 flex-col border-r border-border bg-background">
      <header className="flex h-12 shrink-0 items-center border-b border-border px-3">
        <h2 className="truncate text-sm font-semibold text-foreground">
          {PAGE_CONTENT_LABELS.paneTitle}
        </h2>
      </header>
      <ScrollArea className="min-h-0 flex-1">
        {!page ? (
          <p className="px-4 py-6 text-sm text-muted-foreground">
            左の章立てからページを選択してください。
          </p>
        ) : (
          <div key={page.id} className="flex flex-col gap-6 px-4 py-5">
            <CommonMetaFields page={page} onUpdatePage={onUpdatePage} />
            <div className="flex flex-col gap-4">
              <SectionLabel>内容</SectionLabel>
              <LayoutFields page={page} onUpdatePage={onUpdatePage} />
            </div>
          </div>
        )}
      </ScrollArea>
    </section>
  );
}
