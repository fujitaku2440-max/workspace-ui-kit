import { describe, it, expect } from "vitest";

import {
  buildProposalFilename,
  resolveUniqueProposalFilename,
  sanitizeClientNameForFilename,
} from "@/lib/proposal/filename";

describe("proposal filename", () => {
  it("禁止文字を除去してファイル名を生成する", () => {
    expect(sanitizeClientNameForFilename('株式会社A:B"C')).toBe("株式会社ABC");
    expect(buildProposalFilename("株式会社ABC", new Date("2026-06-01"))).toBe(
      "株式会社ABC_提案_20260601.json",
    );
  });

  it("衝突時に _2 を付与する", () => {
    const base = "株式会社ABC_提案_20260601.json";
    expect(
      resolveUniqueProposalFilename(base, [base]),
    ).toBe("株式会社ABC_提案_20260601_2.json");
    expect(
      resolveUniqueProposalFilename(base, [base, "株式会社ABC_提案_20260601_2.json"]),
    ).toBe("株式会社ABC_提案_20260601_3.json");
  });
});
