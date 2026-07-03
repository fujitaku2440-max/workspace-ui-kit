"use client";

import { useMemo } from "react";

import { type ProposalPage } from "@/lib/schema";
import { groupEnabledPages } from "@/lib/computed/outline";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Pane1Toggle } from "@/components/workspace/Pane1Toggle";

type OutlinePaneProps = {
  workspaceName: string;
  pages: ProposalPage[];
  selectedPageId?: string;
  onSelectPage: (pageId: string) => void;
};

export function OutlinePane({
  workspaceName,
  pages,
  selectedPageId,
  onSelectPage,
}: OutlinePaneProps) {
  const sections = useMemo(() => groupEnabledPages(pages), [pages]);

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border [&_[data-slot=sidebar-container]]:bg-sidebar"
    >
      <SidebarHeader className="border-b border-sidebar-border p-0">
        <div className="flex h-12 items-center justify-between gap-2 px-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[state=expanded]:px-5">
          <h2 className="truncate text-sm font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            {workspaceName}
          </h2>
          <Pane1Toggle />
        </div>
      </SidebarHeader>

      <SidebarContent className="px-1 py-3 group-data-[collapsible=icon]:hidden">
        {sections.map((section) => (
          <SidebarGroup key={section.group} className="px-1">
            <SidebarGroupLabel className="px-2 text-xs font-semibold tracking-wide text-sidebar-foreground/70 uppercase">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.pages.map((page) => {
                  const active = page.id === selectedPageId;
                  return (
                    <SidebarMenuItem key={page.id}>
                      <SidebarMenuButton
                        tooltip={page.outlineLabel}
                        isActive={active}
                        aria-current={active ? "page" : undefined}
                        onClick={() => onSelectPage(page.id)}
                      >
                        <span className="truncate">{page.outlineLabel}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
