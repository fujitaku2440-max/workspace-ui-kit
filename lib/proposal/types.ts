import { type ProposalDocument } from "@/lib/schema";

export type ProposalListItem = {
  /** 案件 ID（ファイル名。例: 株式会社ABC_提案_20260601.json） */
  id: string;
  clientName: string;
  title: string;
  proposalDate: string;
};

export type CreateProposalInput = {
  clientName: string;
  /** 衝突時に確認済みで別名を使う場合 */
  filenameOverride?: string;
};

export type CreateProposalResult = {
  id: string;
  document: ProposalDocument;
};

export type FilenameConflict = {
  code: "FILENAME_CONFLICT";
  baseFilename: string;
  suggestedFilename: string;
};

/**
 * 案件の永続化窓口。Phase 1: FileRepository / Phase 2: DbRepository。
 */
export interface ProposalRepository {
  list(): Promise<ProposalListItem[]>;
  load(id: string): Promise<ProposalDocument>;
  save(id: string, document: ProposalDocument): Promise<void>;
  createFromTemplate(input: CreateProposalInput): Promise<CreateProposalResult>;
  exists(id: string): Promise<boolean>;
}
