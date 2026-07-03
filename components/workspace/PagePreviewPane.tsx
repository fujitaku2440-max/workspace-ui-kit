"use client";

import { type ReactNode } from "react";

import { type ProposalPage, type ProposalPreview } from "@/lib/schema";
import { PAGE_PREVIEW_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

type PagePreviewPaneProps = {
  page: ProposalPage | undefined;
  preview: ProposalPreview;
  clientName: string;
  /** 目次プレビュー用。enabled なページ一覧。 */
  enabledPages: ProposalPage[];
};

type BrandStyle = {
  color: string;
};

function PreviewText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-sm leading-relaxed whitespace-pre-line", className)}>
      {children}
    </p>
  );
}

function SlideHeader({
  heading,
  brand,
}: {
  heading: string;
  brand: BrandStyle;
}) {
  return (
    <div className="shrink-0 px-6 pt-4">
      <h3
        className="text-lg font-semibold"
        style={{ color: brand.color }}
      >
        {heading}
      </h3>
      <Separator
        className="mt-2"
        style={{ backgroundColor: brand.color }}
      />
    </div>
  );
}

function SlideFooter({
  clientName,
  confidentiality,
  cover = false,
}: {
  clientName: string;
  confidentiality: string;
  cover?: boolean;
}) {
  if (cover) {
    return (
      <footer className="shrink-0 px-6 pb-3 text-center text-xs text-muted-foreground">
        {PAGE_PREVIEW_LABELS.coverFooter}
      </footer>
    );
  }

  return (
    <footer className="shrink-0 border-t border-border px-6 py-2 text-xs text-muted-foreground">
      {clientName}｜{confidentiality}
    </footer>
  );
}

function SlideShell({
  page,
  preview,
  clientName,
  brand,
  children,
  cover = false,
}: {
  page: ProposalPage;
  preview: ProposalPreview;
  clientName: string;
  brand: BrandStyle;
  children: ReactNode;
  cover?: boolean;
}) {
  return (
    <article
      aria-label={`${page.heading}のプレビュー`}
      className="flex aspect-[4/3] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      style={{ fontFamily: preview.fontFamily }}
    >
      {!cover ? <SlideHeader heading={page.heading} brand={brand} /> : null}
      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-auto px-6 py-4",
          cover && "justify-center",
        )}
      >
        {children}
      </div>
      <SlideFooter
        clientName={clientName}
        confidentiality={preview.footerConfidentiality}
        cover={cover}
      />
    </article>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm leading-relaxed">
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="flex gap-2">
          <span className="text-muted-foreground">・</span>
          <span className="min-w-0 flex-1 whitespace-pre-line">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function TwoColumnPanel({
  title,
  children,
  brand,
}: {
  title: string;
  children: ReactNode;
  brand: BrandStyle;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div
        className="rounded-md bg-muted px-3 py-1.5 text-sm font-semibold"
        style={{ color: brand.color }}
      >
        {title}
      </div>
      <div className="min-h-0 flex-1 rounded-md border border-border px-3 py-2">
        {children}
      </div>
    </div>
  );
}

function LayoutPreview({
  page,
  enabledPages,
  brand,
}: {
  page: ProposalPage;
  enabledPages: ProposalPage[];
  brand: BrandStyle;
}) {
  switch (page.layoutType) {
    case "cover":
      return (
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-xl font-semibold text-foreground">{page.clientName}</p>
          <h4 className="text-3xl font-bold text-foreground">{page.title}</h4>
          <Separator className="w-4/5" style={{ backgroundColor: brand.color }} />
          <div className="flex flex-col gap-1 text-base text-foreground">
            <p>{page.proposalDate}</p>
            <p>{page.companyName}</p>
          </div>
        </div>
      );

    case "toc": {
      const mainPages = enabledPages.filter(
        (item) => item.outlineGroup === "main",
      );
      const appendixPages = enabledPages.filter(
        (item) => item.outlineGroup === "appendix",
      );

      return (
        <div className="flex flex-col gap-4">
          <div className="flex gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              {mainPages.map((item) => (
                <p key={item.id} className="text-sm">
                  {item.outlineLabel}
                </p>
              ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p
                className="text-sm font-semibold"
                style={{ color: brand.color }}
              >
                {PAGE_PREVIEW_LABELS.tocAppendix}
              </p>
              {appendixPages.map((item) => (
                <p key={item.id} className="text-sm">
                  {item.outlineLabel}
                </p>
              ))}
            </div>
          </div>
          {page.note ? (
            <p className="text-xs text-muted-foreground">{page.note}</p>
          ) : null}
        </div>
      );
    }

    case "empathy-a":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-muted-foreground">
              御社の状況（仮説）
            </p>
            <PreviewText>{page.hypothesis}</PreviewText>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-muted-foreground">
              提案の核
            </p>
            <PreviewText>{page.core}</PreviewText>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-muted-foreground">
              本日の合意事項（CTA）
            </p>
            <PreviewText>{page.cta}</PreviewText>
          </div>
        </div>
      );

    case "freeform":
      return <PreviewText>{page.body}</PreviewText>;

    case "scope-3a":
      return (
        <div className="flex gap-4">
          <TwoColumnPanel title="対象外（Out）" brand={brand}>
            <BulletList items={page.outItems} />
          </TwoColumnPanel>
          <TwoColumnPanel title="対象（In）" brand={brand}>
            <BulletList items={page.inItems} />
          </TwoColumnPanel>
        </div>
      );

    case "scope-3b-overview":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-muted-foreground">
              全体 Out
            </p>
            <PreviewText>{page.overallOut}</PreviewText>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-muted-foreground">
              全体 In
            </p>
            <PreviewText>{page.overallIn}</PreviewText>
          </div>
          {page.note ? (
            <PreviewText className="text-xs text-muted-foreground">
              {page.note}
            </PreviewText>
          ) : null}
        </div>
      );

    case "scope-3b-phases":
      return (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-muted">
                  {["フェーズ", "目的", "成果物", "期間", "単独契約"].map(
                    (header) => (
                      <th
                        key={header}
                        className="border border-border px-2 py-1.5 font-semibold"
                        style={{ color: brand.color }}
                      >
                        {header}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {page.phases.map((phase) => (
                  <tr key={phase.phase}>
                    <td className="border border-border px-2 py-1.5 font-medium">
                      {phase.phase}
                    </td>
                    <td className="border border-border px-2 py-1.5 whitespace-pre-line">
                      {phase.purpose}
                    </td>
                    <td className="border border-border px-2 py-1.5 whitespace-pre-line">
                      {phase.deliverable}
                    </td>
                    <td className="border border-border px-2 py-1.5">
                      {phase.duration}
                    </td>
                    <td className="border border-border px-2 py-1.5">
                      {phase.standaloneContract}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {page.note ? (
            <PreviewText className="text-xs text-muted-foreground">
              {page.note}
            </PreviewText>
          ) : null}
        </div>
      );

    case "alternatives-table":
      return (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-muted">
                  {["", "メリット", "デメリット", "向いている条件"].map(
                    (header) => (
                      <th
                        key={header}
                        className="border border-border px-2 py-1.5 font-semibold"
                        style={{ color: brand.color }}
                      >
                        {header}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {page.rows.map((row) => (
                  <tr
                    key={row.label}
                    className={cn(row.recommended && "bg-accent/40")}
                  >
                    <td className="border border-border px-2 py-1.5 font-medium whitespace-pre-line">
                      {row.label}
                    </td>
                    <td className="border border-border px-2 py-1.5 whitespace-pre-line">
                      {row.merit}
                    </td>
                    <td className="border border-border px-2 py-1.5 whitespace-pre-line">
                      {row.demerit}
                    </td>
                    <td className="border border-border px-2 py-1.5 whitespace-pre-line">
                      {row.fitCondition}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {page.footnote ? (
            <PreviewText className="text-xs text-muted-foreground">
              {page.footnote}
            </PreviewText>
          ) : null}
        </div>
      );

    case "estimate-3col":
      return (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            {page.options.map((option) => (
              <div
                key={option.name}
                className={cn(
                  "flex flex-col gap-2 rounded-lg border px-3 py-3",
                  option.recommended
                    ? "border-primary bg-accent/40"
                    : "border-border bg-card",
                )}
                style={
                  option.recommended
                    ? { borderColor: brand.color }
                    : undefined
                }
              >
                <p
                  className="text-sm font-semibold"
                  style={{ color: brand.color }}
                >
                  {option.name}
                </p>
                <PreviewText className="text-base font-semibold text-foreground">
                  {option.amountRange}
                </PreviewText>
              </div>
            ))}
          </div>
          <PreviewText className="text-muted-foreground">
            {page.statusQuoNote}
          </PreviewText>
          <PreviewText>{page.commonNote}</PreviewText>
        </div>
      );

    case "pii-reference":
      return (
        <p
          className="text-center text-sm leading-relaxed"
          style={{ color: brand.color }}
        >
          {page.text}
        </p>
      );

    case "billing-change-2col":
      return (
        <div className="flex gap-4">
          <TwoColumnPanel title="請求" brand={brand}>
            <BulletList items={page.billingItems} />
          </TwoColumnPanel>
          <TwoColumnPanel title="変更管理" brand={brand}>
            <BulletList items={page.changeMgmtItems} />
          </TwoColumnPanel>
        </div>
      );

    case "checklist":
      return (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-2 text-sm leading-relaxed">
            {page.items.map((item, index) => (
              <li key={`${index}-${item}`} className="flex gap-2">
                <span className="text-muted-foreground">□</span>
                <span className="min-w-0 flex-1 whitespace-pre-line">
                  {item}
                </span>
              </li>
            ))}
          </ul>
          {page.footnote ? (
            <PreviewText className="text-xs text-muted-foreground">
              {page.footnote}
            </PreviewText>
          ) : null}
        </div>
      );

    default: {
      const _exhaustive: never = page;
      return _exhaustive;
    }
  }
}

export function PagePreviewPane({
  page,
  preview,
  clientName,
  enabledPages,
}: PagePreviewPaneProps) {
  const brand = { color: preview.primaryColor };

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-canvas">
      <header className="flex h-12 shrink-0 items-center border-b border-border bg-background px-4">
        <h2 className="truncate text-sm font-semibold text-foreground">
          {PAGE_PREVIEW_LABELS.paneTitle}
        </h2>
      </header>
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex justify-center px-6 py-8">
          {!page ? (
            <p className="text-sm text-muted-foreground">
              {PAGE_PREVIEW_LABELS.empty}
            </p>
          ) : (
            <SlideShell
              key={page.id}
              page={page}
              preview={preview}
              clientName={clientName}
              brand={brand}
              cover={page.layoutType === "cover"}
            >
              <LayoutPreview
                page={page}
                enabledPages={enabledPages}
                brand={brand}
              />
            </SlideShell>
          )}
        </div>
      </ScrollArea>
    </section>
  );
}
