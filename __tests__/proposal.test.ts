import { describe, it, expect } from "vitest";

import {
  setIncludeChapter8InDocument,
  setScopeVariantInDocument,
  updatePageInDocument,
} from "@/lib/computed/proposal";
import { type ProposalDocument } from "@/lib/schema";

import proposalData from "@/data/proposal.json";

describe("updatePageInDocument", () => {
  const document = proposalData as ProposalDocument;

  it("指定ページのフィールドだけ更新する", () => {
    const next = updatePageInDocument(document, "ch1", (page) =>
      page.layoutType === "empathy-a"
        ? { ...page, hypothesis: "更新後の仮説" }
        : page,
    );

    const updated = next.pages.find((page) => page.id === "ch1");
    const untouched = next.pages.find((page) => page.id === "ch2");

    expect(updated?.layoutType).toBe("empathy-a");
    if (updated?.layoutType === "empathy-a") {
      expect(updated.hypothesis).toBe("更新後の仮説");
    }
    expect(untouched?.layoutType).toBe("freeform");
  });

  it("3B 切替で ch3a を無効化し ch3b を有効化する", () => {
    const next = setScopeVariantInDocument(document, "3b");

    expect(next.scopeVariant).toBe("3b");
    expect(next.pages.find((page) => page.id === "ch3a")?.enabled).toBe(false);
    expect(
      next.pages.find((page) => page.id === "ch3b-overview")?.enabled,
    ).toBe(true);
    expect(
      next.pages.find((page) => page.id === "ch3b-phases")?.enabled,
    ).toBe(true);
  });

  it("3A 切替で ch3b を無効化し ch3a を有効化する", () => {
    const with3b = setScopeVariantInDocument(document, "3b");
    const next = setScopeVariantInDocument(with3b, "3a");

    expect(next.scopeVariant).toBe("3a");
    expect(next.pages.find((page) => page.id === "ch3a")?.enabled).toBe(true);
    expect(
      next.pages.find((page) => page.id === "ch3b-overview")?.enabled,
    ).toBe(false);
    expect(
      next.pages.find((page) => page.id === "ch3b-phases")?.enabled,
    ).toBe(false);
  });

  it("章8非表示で ch8 を無効化する", () => {
    const next = setIncludeChapter8InDocument(document, false);

    expect(next.includeChapter8).toBe(false);
    expect(next.pages.find((page) => page.id === "ch8")?.enabled).toBe(false);
  });

  it("章8表示で ch8 を有効化する", () => {
    const hidden = setIncludeChapter8InDocument(document, false);
    const next = setIncludeChapter8InDocument(hidden, true);

    expect(next.includeChapter8).toBe(true);
    expect(next.pages.find((page) => page.id === "ch8")?.enabled).toBe(true);
  });
});
