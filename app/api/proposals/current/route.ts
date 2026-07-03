import { NextResponse } from "next/server";

import { loadDemoProposalPayload } from "@/lib/proposal/demo-document";
import { isProposalDemoMode } from "@/lib/proposal/demo-mode";
import {
  getProposalRepository,
  resolveEnvProposalId,
} from "@/lib/proposal/file-repository";

export async function GET(request: Request) {
  if (isProposalDemoMode()) {
    return NextResponse.json(await loadDemoProposalPayload());
  }

  const repo = getProposalRepository();
  const envId = resolveEnvProposalId();

  if (envId) {
    try {
      const document = await repo.load(envId);
      return NextResponse.json({ id: envId, document, source: "env" });
    } catch {
      return NextResponse.json(
        { error: `PROPOSAL_FILE の案件が見つかりません: ${envId}` },
        { status: 404 },
      );
    }
  }

  const { searchParams } = new URL(request.url);
  const lastOpenedId = searchParams.get("lastOpenedId");

  if (lastOpenedId) {
    try {
      const document = await repo.load(lastOpenedId);
      return NextResponse.json({
        id: lastOpenedId,
        document,
        source: "lastOpened",
      });
    } catch {
      return NextResponse.json(
        { code: "NO_ACTIVE_PROPOSAL", error: "前回の案件が見つかりません" },
        { status: 404 },
      );
    }
  }

  return NextResponse.json(
    { code: "NO_ACTIVE_PROPOSAL", error: "開く案件が指定されていません" },
    { status: 404 },
  );
}
