import { ProposalWorkspaceLoader } from "@/components/workspace/ProposalWorkspaceLoader";
import workspaceData from "@/data/workspace.json";
import { isProposalDemoMode } from "@/lib/proposal/demo-mode";
import { workspaceSchema } from "@/lib/schema";

export default function Page() {
  const wsResult = workspaceSchema.safeParse(workspaceData);

  if (!wsResult.success) {
    throw new Error(
      `workspace.json: ${wsResult.error.issues[0]?.message ?? "形式が正しくありません"}`,
    );
  }

  return (
    <ProposalWorkspaceLoader
      workspace={wsResult.data}
      demoMode={isProposalDemoMode()}
    />
  );
}
