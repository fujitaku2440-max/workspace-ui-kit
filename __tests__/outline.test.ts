import { describe, it, expect } from "vitest";

import { groupEnabledPages } from "@/lib/computed/outline";
import { type ProposalPage } from "@/lib/schema";

import proposalData from "@/data/proposal.json";

describe("groupEnabledPages", () => {
  it("enabled: false のページを除外する", () => {
    const pages = proposalData.pages as ProposalPage[];
    const sections = groupEnabledPages(pages);
    const allIds = sections.flatMap((section) =>
      section.pages.map((page) => page.id),
    );

    expect(allIds).not.toContain("ch3b-overview");
    expect(allIds).not.toContain("ch3b-phases");
  });

  it("outlineGroup ごとに 表紙・目次 / 本編 / 付録 の順で返す", () => {
    const pages = proposalData.pages as ProposalPage[];
    const sections = groupEnabledPages(pages);

    expect(sections.map((section) => section.group)).toEqual([
      "front",
      "main",
      "appendix",
    ]);
    expect(sections[0]?.label).toBe("表紙・目次");
    expect(sections[1]?.label).toBe("本編");
    expect(sections[2]?.label).toBe("付録");
  });
});
