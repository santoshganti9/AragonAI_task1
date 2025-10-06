"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Board } from "@/lib/types";

export type NewTaskInput = {
  columnId: string;
  title: string;
  content?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
};

const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export function CreateTaskDialog({
  open,
  onOpenChange,
  board,
  onSubmit,
  initial,
  isEdit = false,
  disableColumnSelect = false,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  board: Board;
  onSubmit: (input: NewTaskInput) => void;
  initial?: Partial<NewTaskInput> & { title?: string };
  isEdit?: boolean;
  disableColumnSelect?: boolean;
}) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<NewTaskInput["priority"]>("LOW");
  const defaultCol = board.columns[0]?.id ?? "";
  const [columnId, setColumnId] = useState<string>(defaultCol);

  // Reset column when board changes
  useEffect(() => {
    setColumnId(initial?.columnId ?? board.columns[0]?.id ?? "");
    setTitle(initial?.title ?? "");
    setContent(initial?.content ?? "");
    setPriority((initial?.priority as NewTaskInput["priority"]) ?? "LOW");
  }, [board.id, initial?.columnId, initial?.title, initial?.content, initial?.priority]);

  function handleCreate() {
    const t = title.trim();
    if (!t || !columnId) return;
    onSubmit({ columnId, title: t, content: content.trim() || undefined, priority });
    // reset
    setTitle("");
    setContent("");
    setPriority("LOW");
    setColumnId(board.columns[0]?.id ?? "");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Task" : "Add New Task"}</DialogTitle>
          <DialogDescription>{isEdit ? "Update task details or move to another column." : "Fill task details and choose a column."}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Column</Label>
            {disableColumnSelect ? (
              <Input value={board.columns.find((c) => c.id === columnId)?.title ?? ""} disabled />
            ) : (
              <Select value={columnId} onValueChange={(v) => setColumnId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select column" />
                </SelectTrigger>
                <SelectContent>
                  {board.columns.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-title">Task title</Label>
            <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Implement auth" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-content">Task content</Label>
            <textarea
              id="task-content"
              className="min-h-24 w-full resize-y rounded-md border bg-background p-2 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Details, acceptance criteria, links..."
            />
          </div>

          <div className="space-y-2">
            <Label>Priority</Label>
            <Select value={priority as string} onValueChange={(v) => setPriority(v as NewTaskInput["priority"]) }>
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="mt-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleCreate}>
            {isEdit ? "Save Changes" : "Create Task"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
