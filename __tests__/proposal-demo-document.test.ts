import { describe, expect, it } from "vitest";

import { loadDemoProposalDocument } from "@/lib/proposal/demo-document";
import { proposalDocumentSchema } from "@/lib/schema";

describe("loadDemoProposalDocument", () => {
  it("data/proposal.json を ProposalDocument として読み込める", async () => {
    const document = await loadDemoProposalDocument();
    const parsed = proposalDocumentSchema.safeParse(document);
    expect(parsed.success).toBe(true);
    expect(document.clientName).toBe("株式会社ABC");
  });
});
