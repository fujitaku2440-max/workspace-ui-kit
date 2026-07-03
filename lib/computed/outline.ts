import {
  type OutlineGroup,
  type ProposalPage,
  outlineGroupSchema,
} from "@/lib/schema";
import { OUTLINE_GROUP_LABELS } from "@/lib/labels";

/** Pane 1 で章グループを並べる固定順。 */
export const OUTLINE_GROUP_ORDER = outlineGroupSchema.options;

export type OutlineSection = {
  group: OutlineGroup;
  label: string;
  pages: ProposalPage[];
};

/**
 * `enabled: true` のページだけを `outlineGroup` ごとに束ねる。
 * 各グループ内の順序は `pages` 配列の出現順を維持する。
 */
export function groupEnabledPages(pages: ProposalPage[]): OutlineSection[] {
  const enabled = pages.filter((page) => page.enabled);

  return OUTLINE_GROUP_ORDER.map((group) => ({
    group,
    label: OUTLINE_GROUP_LABELS[group],
    pages: enabled.filter((page) => page.outlineGroup === group),
  })).filter((section) => section.pages.length > 0);
}
