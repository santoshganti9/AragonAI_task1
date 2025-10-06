"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskCard } from "@/components/task-card";
import { Board, Column } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { MoreVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function KanbanBoard({
  board,
  onEditTask,
  onDeleteTask,
  onAddTask,
  onRenameColumn,
  onDeleteColumn,
}: {
  board: Board;
  onEditTask?: (taskId: string, columnId: string) => void;
  onDeleteTask?: (taskId: string, columnId: string) => void;
  onAddTask?: (columnId: string) => void;
  onRenameColumn?: (columnId: string) => void;
  onDeleteColumn?: (columnId: string) => void;
}) {
  const tasksById = board.tasks;

  return (
    <div className="flex h-full min-h-0 gap-4 overflow-x-auto overflow-y-auto pb-2">
      {board.columns.map((col) => (
        <ColumnView
          key={col.id}
          column={col}
          tasks={tasksById}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onAddTask={onAddTask}
          onRenameColumn={onRenameColumn}
          onDeleteColumn={onDeleteColumn}
        />
      ))}
    </div>
  );
}

function ColumnView({ column, tasks, onEditTask, onDeleteTask, onAddTask, onRenameColumn, onDeleteColumn }: { column: Column; tasks: Board["tasks"]; onEditTask?: (taskId: string, columnId: string) => void; onDeleteTask?: (taskId: string, columnId: string) => void; onAddTask?: (columnId: string) => void; onRenameColumn?: (columnId: string) => void; onDeleteColumn?: (columnId: string) => void; }) {
  return (
    <Card className="min-w-80 flex-1 bg-card/30">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            <span className="inline-block h-2 w-2 rounded-full bg-primary/70" />
            {column.title} {" "}
            <span className="font-normal">({column.taskIds.length})</span>
          </CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Column actions">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onRenameColumn?.(column.id)}>Rename Column</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDeleteColumn?.(column.id)}>Delete Column</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3">
          {column.taskIds.map((id) => (
            <TaskCard key={id} taskId={id} columnId={column.id} task={tasks[id]} onEdit={onEditTask} onDelete={onDeleteTask} />
          ))}
          <Button onClick={() => onAddTask?.(column.id)} variant="secondary" className="mt-1 w-full justify-center gap-2 cursor-pointer">
            <Plus className="h-4 w-4" /> Add Task
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

 
