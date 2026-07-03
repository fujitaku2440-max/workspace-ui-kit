import { NextResponse } from "next/server";

import { loadDemoProposalListItem } from "@/lib/proposal/demo-document";
import { isProposalDemoMode } from "@/lib/proposal/demo-mode";
import { proposalDemoWriteForbiddenResponse } from "@/lib/proposal/demo-response";
import {
  createProposalWithConflictCheck,
  FilenameConflictError,
  getProposalRepository,
} from "@/lib/proposal/file-repository";
import { type CreateProposalInput } from "@/lib/proposal/types";

export async function GET() {
  if (isProposalDemoMode()) {
    return NextResponse.json({ items: [await loadDemoProposalListItem()] });
  }

  const repo = getProposalRepository();
  const items = await repo.list();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  if (isProposalDemoMode()) {
    return proposalDemoWriteForbiddenResponse();
  }

  const repo = getProposalRepository();
  let body: CreateProposalInput;

  try {
    body = (await request.json()) as CreateProposalInput;
  } catch {
    return NextResponse.json(
      { error: "JSON の形式が正しくありません" },
      { status: 400 },
    );
  }

  if (!body.clientName?.trim()) {
    return NextResponse.json(
      { error: "御社名を入力してください" },
      { status: 400 },
    );
  }

  try {
    const result = await createProposalWithConflictCheck(repo, body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof FilenameConflictError) {
      return NextResponse.json(
        {
          code: error.code,
          baseFilename: error.baseFilename,
          suggestedFilename: error.suggestedFilename,
        },
        { status: 409 },
      );
    }
    throw error;
  }
}
