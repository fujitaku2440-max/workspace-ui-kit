"use client";

import { useEffect } from "react";

import { useSidebar } from "@/components/ui/sidebar";

/** 企画書モード初回表示時に Pane 1（章立て）を展開する。 */
export function ProposalSidebarAutoExpand() {
  const { setOpen } = useSidebar();

  useEffect(() => {
    setOpen(true);
  }, [setOpen]);

  return null;
}
