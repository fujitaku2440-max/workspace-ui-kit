import { NextResponse } from "next/server";

import { PROPOSAL_STORAGE_LABELS } from "@/lib/labels";

/** デモモードで書き込み API を拒否する。 */
export function proposalDemoWriteForbiddenResponse() {
  return NextResponse.json(
    { error: PROPOSAL_STORAGE_LABELS.demoReadOnlyError },
    { status: 403 },
  );
}
