const FORBIDDEN_FILENAME_CHARS = /[\\/:*?"<>|]/g;

/** ファイル名に使えない文字を除去する。 */
export function sanitizeClientNameForFilename(clientName: string): string {
  return clientName.replace(FORBIDDEN_FILENAME_CHARS, "").trim();
}

export function formatJapaneseDate(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatDateSlug(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/** `{御社名}_提案_{YYYYMMDD}.json`（【】は含めない）。 */
export function buildProposalFilename(
  clientName: string,
  date: Date = new Date(),
): string {
  const safeName = sanitizeClientNameForFilename(clientName) || "新規案件";
  return `${safeName}_提案_${formatDateSlug(date)}.json`;
}

/**
 * 衝突時に `_2`, `_3` … を付与したファイル名を返す。
 * `baseFilename` が未使用ならそのまま返す。
 */
export function resolveUniqueProposalFilename(
  baseFilename: string,
  existingFilenames: readonly string[],
): string {
  const existing = new Set(existingFilenames);
  if (!existing.has(baseFilename)) {
    return baseFilename;
  }

  const dotIndex = baseFilename.lastIndexOf(".json");
  const stem =
    dotIndex >= 0 ? baseFilename.slice(0, dotIndex) : baseFilename;

  for (let suffix = 2; suffix < 100; suffix += 1) {
    const candidate = `${stem}_${suffix}.json`;
    if (!existing.has(candidate)) {
      return candidate;
    }
  }

  throw new Error("一意な案件ファイル名を生成できませんでした");
}

/** 案件 ID（ファイル名）のパストラバーサル防止。 */
export function assertSafeProposalId(id: string): void {
  if (
    !id ||
    id.includes("..") ||
    id.includes("/") ||
    id.includes("\\") ||
    !id.endsWith(".json")
  ) {
    throw new Error("不正な案件 ID です");
  }
}
