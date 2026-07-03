import { readFile, writeFile, readdir, mkdir, access } from "node:fs/promises";
import path from "node:path";

import {
  buildProposalFilename,
  formatJapaneseDate,
  assertSafeProposalId,
  resolveUniqueProposalFilename,
} from "@/lib/proposal/filename";
import {
  parseProposalJson,
  parseProposalUnknown,
  serializeProposalDocument,
} from "@/lib/proposal/file-mapper";
import {
  PROPOSAL_CLIENTS_DIR,
  PROPOSAL_TEMPLATE_PATH,
} from "@/lib/proposal/paths";
import {
  type CreateProposalInput,
  type CreateProposalResult,
  type ProposalListItem,
  type ProposalRepository,
} from "@/lib/proposal/types";
import { type ProposalDocument } from "@/lib/schema";

function projectPath(relativePath: string): string {
  return path.join(/* turbopackIgnore: true */ process.cwd(), relativePath);
}

async function ensureClientsDir(): Promise<string> {
  const dir = projectPath(PROPOSAL_CLIENTS_DIR);
  await mkdir(dir, { recursive: true });
  return dir;
}

function proposalFilePath(id: string): string {
  assertSafeProposalId(id);
  return path.join(projectPath(PROPOSAL_CLIENTS_DIR), id);
}

function applyClientToDocument(
  template: ProposalDocument,
  clientName: string,
  proposalDate: string,
): ProposalDocument {
  return {
    ...template,
    clientName,
    proposalDate,
    pages: template.pages.map((page) => {
      if (page.layoutType === "cover") {
        return {
          ...page,
          clientName,
          proposalDate,
        };
      }
      return page;
    }),
  };
}

export class FileProposalRepository implements ProposalRepository {
  async list(): Promise<ProposalListItem[]> {
    const dir = await ensureClientsDir();
    const entries = await readdir(dir, { withFileTypes: true });
    const items: ProposalListItem[] = [];

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
      try {
        const raw = await readFile(path.join(dir, entry.name), "utf8");
        const doc = parseProposalJson(raw);
        items.push({
          id: entry.name,
          clientName: doc.clientName,
          title: doc.title,
          proposalDate: doc.proposalDate,
        });
      } catch {
        // 壊れた JSON は一覧から除外
      }
    }

    return items.sort((a, b) => a.id.localeCompare(b.id, "ja"));
  }

  async load(id: string): Promise<ProposalDocument> {
    const filePath = proposalFilePath(id);
    const raw = await readFile(filePath, "utf8");
    return parseProposalJson(raw);
  }

  async save(id: string, document: ProposalDocument): Promise<void> {
    assertSafeProposalId(id);
    await ensureClientsDir();
    await writeFile(proposalFilePath(id), serializeProposalDocument(document), "utf8");
  }

  async exists(id: string): Promise<boolean> {
    try {
      assertSafeProposalId(id);
      await access(proposalFilePath(id));
      return true;
    } catch {
      return false;
    }
  }

  async createFromTemplate(
    input: CreateProposalInput,
  ): Promise<CreateProposalResult> {
    const clientName = input.clientName.trim() || "新規案件";
    const now = new Date();
    const baseFilename = buildProposalFilename(clientName, now);

    await ensureClientsDir();
    const dir = projectPath(PROPOSAL_CLIENTS_DIR);
    const existing = (await readdir(dir)).filter((name) =>
      name.endsWith(".json"),
    );

    let filename = input.filenameOverride ?? baseFilename;
    assertSafeProposalId(filename);

    if (!input.filenameOverride && existing.includes(baseFilename)) {
      filename = resolveUniqueProposalFilename(baseFilename, existing);
    } else if (existing.includes(filename)) {
      filename = resolveUniqueProposalFilename(filename, existing);
    }

    const templateRaw = await readFile(
      projectPath(PROPOSAL_TEMPLATE_PATH),
      "utf8",
    );
    const template = parseProposalUnknown(JSON.parse(templateRaw));
    const proposalDate = formatJapaneseDate(now);
    const document = applyClientToDocument(template, clientName, proposalDate);

    await writeFile(
      proposalFilePath(filename),
      serializeProposalDocument(document),
      "utf8",
    );

    return { id: filename, document };
  }
}

/** Phase 2 では REPOSITORY=db のとき DbProposalRepository を返す。 */
export function getProposalRepository(): ProposalRepository {
  return new FileProposalRepository();
}

/** 起動時優先: PROPOSAL_FILE 環境変数から案件 ID を解決する。 */
export function resolveEnvProposalId(): string | null {
  const envPath = process.env.PROPOSAL_FILE?.trim();
  if (!envPath) return null;

  const normalized = envPath.replace(/\\/g, "/");
  const id = path.basename(normalized);
  assertSafeProposalId(id);
  return id;
}

export class FilenameConflictError extends Error {
  readonly code = "FILENAME_CONFLICT" as const;
  readonly baseFilename: string;
  readonly suggestedFilename: string;

  constructor(baseFilename: string, suggestedFilename: string) {
    super(`案件ファイルが既に存在します: ${baseFilename}`);
    this.name = "FilenameConflictError";
    this.baseFilename = baseFilename;
    this.suggestedFilename = suggestedFilename;
  }
}

/** POST 作成時: 衝突を検出して確認用エラーを投げる。 */
export async function createProposalWithConflictCheck(
  repo: ProposalRepository,
  input: CreateProposalInput,
): Promise<CreateProposalResult> {
  if (input.filenameOverride) {
    return repo.createFromTemplate(input);
  }

  const clientName = input.clientName.trim() || "新規案件";
  const baseFilename = buildProposalFilename(clientName);
  const exists = await repo.exists(baseFilename);

  if (exists) {
    const dir = projectPath(PROPOSAL_CLIENTS_DIR);
    const existing = (await readdir(dir)).filter((name) =>
      name.endsWith(".json"),
    );
    const suggestedFilename = resolveUniqueProposalFilename(
      baseFilename,
      existing,
    );
    throw new FilenameConflictError(baseFilename, suggestedFilename);
  }

  return repo.createFromTemplate(input);
}
