"use client";

import Link from "next/link";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import type { Board } from "@/lib/types";

export function Sidebar({
  activeId,
  onSelect,
  boards,
  onCreateBoard,
}: {
  activeId: string;
  onSelect: (boardId: string) => void;
  boards: Board[];
  onCreateBoard: () => void;
}) {
  return (
    <aside className="flex h-[calc(100vh-56px)] w-72 shrink-0 flex-col border-r bg-card/30 p-3">
      {/* Fixed logo/header area */}
      <div className="flex h-12 items-center px-2">
        <span className="text-xl font-semibold leading-none tracking-tight">SG Kanban</span>
      </div>
      <div className="px-2 pb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        All Boards ({boards.length})
      </div>
      {/* Scrollable boards list */}
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-1 pr-2">
          {boards.map((b) => (
            <button
              key={b.id}
              onClick={() => onSelect(b.id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm",
                activeId === b.id
                  ? "bg-primary/10 text-primary ring-1 ring-primary/40"
                  : "hover:bg-muted/40"
              )}
            >
              <span className="truncate">{b.name}</span>
            </button>
          ))}
          <Button variant="ghost" className="w-full justify-start px-3 cursor-pointer" onClick={onCreateBoard}> 
            + Create New Board
          </Button>
        </div>
      </ScrollArea>
      <Separator className="my-2" />
      <div className="mt-auto flex items-center justify-between px-1">
        <span className="text-xs text-muted-foreground">Theme</span>
        <ThemeToggle />
      </div>
    </aside>
  );
}
