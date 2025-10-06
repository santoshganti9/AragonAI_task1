"use client";

import { Card } from "@/components/ui/card";
import { Task } from "@/lib/types";
import { Pencil, Trash, Check } from "lucide-react";

export function TaskCard({
  task,
  taskId,
  columnId,
  onEdit,
  onDelete,
}: {
  task: Task;
  taskId: string;
  columnId: string;
  onEdit?: (taskId: string, columnId: string) => void;
  onDelete?: (taskId: string, columnId: string) => void;
}) {
  const priority = task.priority;
  const barClass =
    priority === "URGENT"
      ? "bg-red-500"
      : priority === "HIGH"
      ? "bg-orange-500"
      : priority === "MEDIUM"
      ? "bg-yellow-500"
      : priority === "LOW"
      ? "bg-emerald-500"
      : "bg-muted-foreground";
  return (
    <div className="group relative">
      <Card className="relative z-10 select-none overflow-hidden rounded-lg border bg-card p-3 text-sm shadow-sm">
        {/* Priority top bar */}
        <span
          className={`absolute left-0 right-0 top-0 h-1 rounded-t-lg ${priority ? barClass : "bg-muted-foreground/40"}`}
          title={priority ? `${priority} priority` : "No priority"}
        />
        <div className="flex items-center gap-2">
          <div className="font-medium leading-snug">{task.title}</div>
        </div>
        {task.content ? (
          <div className="mt-1.5 text-xs text-muted-foreground">{task.content}</div>
        ) : null}

        <div className="absolute right-2 top-2 hidden gap-1 group-hover:flex">
          <button
            aria-label="Delete task"
            className="cursor-pointer rounded p-1 hover:bg-muted"
            onClick={() => onDelete?.(taskId, columnId)}
          >
            <Trash className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Edit task"
            className="cursor-pointer rounded p-1 hover:bg-muted"
            onClick={() => onEdit?.(taskId, columnId)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            aria-label="Mark task"
            title="Mark"
            className="cursor-pointer rounded bg-emerald-600 p-1 text-white hover:bg-emerald-700"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
        </div>
      </Card>
    </div>
  );
}
