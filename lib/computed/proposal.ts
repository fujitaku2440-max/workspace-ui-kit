import {
  type ProposalDocument,
  type ProposalPage,
  type ScopeVariant,
} from "@/lib/schema";

/** ページ ID を指定して immutable に 1 ページを更新する。 */
export function updatePageInDocument(
  document: ProposalDocument,
  pageId: string,
  updater: (page: ProposalPage) => ProposalPage,
): ProposalDocument {
  return {
    ...document,
    pages: document.pages.map((page) =>
      page.id === pageId ? updater(page) : page,
    ),
  };
}

function isScope3aPage(page: ProposalPage) {
  return page.layoutType === "scope-3a";
}

function isScope3bPage(page: ProposalPage) {
  return (
    page.layoutType === "scope-3b-overview" ||
    page.layoutType === "scope-3b-phases"
  );
}

/** 章3 の 3A / 3B 切替に伴い `enabled` と `scopeVariant` を同期する。 */
export function setScopeVariantInDocument(
  document: ProposalDocument,
  variant: ScopeVariant,
): ProposalDocument {
  return {
    ...document,
    scopeVariant: variant,
    pages: document.pages.map((page) => {
      if (isScope3aPage(page)) {
        return { ...page, enabled: variant === "3a" };
      }
      if (isScope3bPage(page)) {
        return { ...page, enabled: variant === "3b" };
      }
      return page;
    }),
  };
}

/** 切替後に選択すべき章3ページ ID。該当なしなら空文字。 */
export function defaultScopePageId(
  pages: ProposalPage[],
  variant: ScopeVariant,
): string {
  const matcher =
    variant === "3a"
      ? isScope3aPage
      : (page: ProposalPage) => page.layoutType === "scope-3b-overview";

  return pages.find((page) => matcher(page))?.id ?? "";
}

/** 章3切替で現在の選択ページが無効になるか。 */
export function shouldReselectOnScopeChange(
  pages: ProposalPage[],
  selectedPageId: string,
  nextVariant: ScopeVariant,
): boolean {
  const selected = pages.find((page) => page.id === selectedPageId);
  if (!selected) return false;

  if (nextVariant === "3a") return isScope3bPage(selected);
  return isScope3aPage(selected);
}

function isChapter8Page(page: ProposalPage) {
  return page.layoutType === "checklist";
}

/** 章8 の表示/非表示に伴い `enabled` と `includeChapter8` を同期する。 */
export function setIncludeChapter8InDocument(
  document: ProposalDocument,
  include: boolean,
): ProposalDocument {
  return {
    ...document,
    includeChapter8: include,
    pages: document.pages.map((page) =>
      isChapter8Page(page) ? { ...page, enabled: include } : page,
    ),
  };
}

/** 章8非表示時に章7へ戻す。章7が無ければ最後の有効ページ。 */
export function defaultPageIdWhenChapter8Hidden(
  pages: ProposalPage[],
): string {
  const chapter7 = pages.find((page) => page.id === "ch7");
  if (chapter7?.enabled) return chapter7.id;

  const enabled = pages.filter(
    (page) => page.enabled && !isChapter8Page(page),
  );
  return enabled.at(-1)?.id ?? "";
}

/** 章8非表示化で現在の選択ページが無効になるか。 */
export function shouldReselectOnChapter8Hide(
  pages: ProposalPage[],
  selectedPageId: string,
): boolean {
  const selected = pages.find((page) => page.id === selectedPageId);
  return selected ? isChapter8Page(selected) : false;
}
