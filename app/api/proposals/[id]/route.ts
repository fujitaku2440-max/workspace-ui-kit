import { NextResponse } from "next/server";

import { loadDemoProposalPayload } from "@/lib/proposal/demo-document";
import { isProposalDemoMode, PROPOSAL_DEMO_ID } from "@/lib/proposal/demo-mode";
import { proposalDemoWriteForbiddenResponse } from "@/lib/proposal/demo-response";
import { getProposalRepository } from "@/lib/proposal/file-repository";
import { parseProposalJson } from "@/lib/proposal/file-mapper";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const decodedId = decodeURIComponent(id);

  if (isProposalDemoMode()) {
    if (decodedId === PROPOSAL_DEMO_ID) {
      return NextResponse.json(await loadDemoProposalPayload());
    }
    return NextResponse.json({ error: "案件が見つかりません" }, { status: 404 });
  }

  const repo = getProposalRepository();

  try {
    const document = await repo.load(decodeURIComponent(id));
    return NextResponse.json({ id: decodeURIComponent(id), document });
  } catch {
    return NextResponse.json({ error: "案件が見つかりません" }, { status: 404 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  if (isProposalDemoMode()) {
    return proposalDemoWriteForbiddenResponse();
  }

  const { id: rawId } = await context.params;
  const id = decodeURIComponent(rawId);
  const repo = getProposalRepository();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON の形式が正しくありません" }, { status: 400 });
  }

  const document =
    body &&
    typeof body === "object" &&
    "document" in body &&
    body.document !== undefined
      ? parseProposalJson(JSON.stringify(body.document))
      : parseProposalJson(JSON.stringify(body));

  try {
    await repo.save(id, document);
    return NextResponse.json({ id, saved: true });
  } catch {
    return NextResponse.json({ error: "保存に失敗しました" }, { status: 500 });
  }
}
