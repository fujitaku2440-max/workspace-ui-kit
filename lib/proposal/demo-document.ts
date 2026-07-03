import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseProposalJson } from "@/lib/proposal/file-mapper";
import { PROPOSAL_DEMO_ID } from "@/lib/proposal/demo-mode";
import { type ProposalListItem } from "@/lib/proposal/types";
import { type ProposalDocument } from "@/lib/schema";

const DEMO_PROPOSAL_PATH = "data/proposal.json";

function demoProposalPath(): string {
  return path.join(/* turbopackIgnore: true */ process.cwd(), DEMO_PROPOSAL_PATH);
}

/** リポジトリ同梱のサンプル案件（株式会社ABC）を読み込む。 */
export async function loadDemoProposalDocument(): Promise<ProposalDocument> {
  const raw = await readFile(demoProposalPath(), "utf8");
  return parseProposalJson(raw);
}

export async function loadDemoProposalPayload(): Promise<{
  id: string;
  document: ProposalDocument;
  source: "demo";
  demoMode: true;
}> {
  const document = await loadDemoProposalDocument();
  return {
    id: PROPOSAL_DEMO_ID,
    document,
    source: "demo",
    demoMode: true,
  };
}

export async function loadDemoProposalListItem(): Promise<ProposalListItem> {
  const document = await loadDemoProposalDocument();
  return {
    id: PROPOSAL_DEMO_ID,
    clientName: document.clientName,
    title: document.title,
    proposalDate: document.proposalDate,
  };
}
