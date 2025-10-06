"use client";

import { useMemo, useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { KanbanBoard } from "@/components/kanban-board";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateBoardDialog } from "@/components/create-board-dialog";
import { CreateTaskDialog, type NewTaskInput } from "@/components/create-task-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import type { Board, NewBoardInput } from "@/lib/types";
import { Plus, MoreVertical } from "lucide-react";
import { useEffect } from "react";
import { getBoards, postCreateBoard, postCreateTask, putUpdateTask, deleteTaskById, postCreateColumn, putUpdateColumn, deleteColumnById, getBoardTasks } from "@/lib/api";

export default function BoardsPage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [openCreate, setOpenCreate] = useState(false);
  const [openTask, setOpenTask] = useState(false);
  const [editTask, setEditTask] = useState<{ taskId: string; columnId: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ taskId: string; columnId: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const apiBoards = await getBoards();
        if (!mounted) return;
        const mapped: Board[] = apiBoards.map((b) => ({
          id: b.id,
          name: b.name,
          columns: b.columns.map((c: { id: string; name: string }) => ({ id: c.id, title: c.name, taskIds: [] })),
          tasks: {},
        }));
        setBoards(mapped);
        if (mapped[0]) setActiveId(mapped[0].id);
      } catch (e: any) {
        setError(e?.message ?? "Failed to load boards");
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Load tasks when active board changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const b = boards.find((x) => x.id === activeId);
      if (!b) return;
      try {
        const items = await getBoardTasks(b.id);
        if (cancelled) return;
        // Build tasks map and column taskIds
        const tasksMap: Board["tasks"] = {};
        const colTaskIds: Record<string, string[]> = Object.fromEntries(b.columns.map((c) => [c.id, []]));
        for (const t of items) {
          const id = t.id;
          tasksMap[id] = {
            id,
            title: t.title,
            content: t.content ?? undefined,
            priority: (t.priority?.toUpperCase?.() as Board["tasks"][string]["priority"]) ?? undefined,
          };
          // find column by name (status) case-insensitively
          const status = t.status ?? "";
          const col = b.columns.find((c) => c.title.toLowerCase() === status.toLowerCase());
          if (col) {
            colTaskIds[col.id].push(id);
          }
        }
        setBoards((prev) => prev.map((board) => {
          if (board.id !== b.id) return board;
          return {
            ...board,
            tasks: tasksMap,
            columns: board.columns.map((c) => ({ ...c, taskIds: colTaskIds[c.id] ?? [] })),
          };
        }));
      } catch (e) {
        console.error(e);
        if (!cancelled) setError((e as any)?.message ?? "Failed to load tasks");
      }
    })();
    return () => { cancelled = true; };
  }, [activeId, boards.map((b) => b.id).join(",")]);

  // users removed from Create Board modal

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeId)!,
    [activeId, boards]
  );

  async function handleCreateBoard(input: NewBoardInput) {
    try {
      const created = await postCreateBoard({ name: input.name, columns: input.columns });
      const mapped: Board = {
        id: created.id,
        name: created.name,
        columns: created.columns.map((c: { id: string; name: string }) => ({ id: c.id, title: c.name, taskIds: [] })),
        tasks: {},
      };
      setBoards((prev) => [...prev, mapped]);
      setActiveId(created.id);
    } catch (e) {
      console.error(e);
    }
  }

  function handleCompleteTask(taskId: string, fromColumnId: string) {
    setBoards((prev) => prev.map((b) => {
      if (b.id !== activeId) return b;
      // Find target 'Done' column else fall back to last column
      const doneCol = b.columns.find((c) => c.title.toLowerCase() === "done") ?? b.columns[b.columns.length - 1];
      if (!doneCol) return b;
      const updatedColumns = b.columns.map((c) => {
        if (c.id === fromColumnId) {
          return { ...c, taskIds: c.taskIds.filter((id) => id !== taskId) };
        }
        if (c.id === doneCol.id) {
          // Avoid duplicate if already there
          return c.taskIds.includes(taskId) ? c : { ...c, taskIds: [...c.taskIds, taskId] };
        }
        return c;
      });
      return { ...b, columns: updatedColumns };
    }));
  }

  async function handleCreateTask(input: NewTaskInput) {
    try {
      if (!activeBoard) return;
      const created = await postCreateTask({
        boardId: activeBoard.id,
        columnId: input.columnId,
        title: input.title,
        content: input.content,
        priority: input.priority,
      });
      const newId = created.id;
      const newPriority = (created.priority?.toUpperCase?.() as Board["tasks"][string]["priority"]) ?? undefined;
      setBoards((prev) => prev.map((b) => {
        if (b.id !== activeId) return b;
        return {
          ...b,
          tasks: {
            ...b.tasks,
            [newId]: { id: newId, title: created.title, content: created.content ?? undefined, priority: newPriority },
          },
          columns: b.columns.map((c) => (c.id === created.columnId ? { ...c, taskIds: [...c.taskIds, newId] } : c)),
        };
      }));
    } catch (e) {
      console.error(e);
      setError((e as any)?.message ?? "Failed to create task");
    }
  }

  async function handleEditTaskSubmit(input: NewTaskInput) {
    if (!editTask) return;
    const { taskId, columnId: prevColId } = editTask;
    try {
      // Persist to backend
      await putUpdateTask(taskId, {
        title: input.title,
        content: input.content,
        priority: input.priority,
        columnId: input.columnId !== prevColId ? input.columnId : undefined,
      });
      // Update local state
      setBoards((prev) => prev.map((b) => {
        if (b.id !== activeId) return b;
        const updatedTasks = { ...b.tasks, [taskId]: { ...b.tasks[taskId], title: input.title, content: input.content, priority: input.priority } };
        let updatedColumns = b.columns.map((c) => ({ ...c }));
        if (prevColId !== input.columnId) {
          updatedColumns = updatedColumns.map((c) => c.id === prevColId ? { ...c, taskIds: c.taskIds.filter((id) => id !== taskId) } : c);
          updatedColumns = updatedColumns.map((c) => c.id === input.columnId ? { ...c, taskIds: [...c.taskIds, taskId] } : c);
        }
        return { ...b, tasks: updatedTasks, columns: updatedColumns };
      }));
    } catch (e) {
      console.error(e);
      setError((e as any)?.message ?? "Failed to update task");
    } finally {
      setEditTask(null);
    }
  }

  function onEditTask(taskId: string, columnId: string) {
    setEditTask({ taskId, columnId });
    setOpenTask(true);
  }

  function onDeleteTask(taskId: string, columnId: string) {
    setConfirmDelete({ taskId, columnId });
  }

  async function confirmDeleteTask() {
    if (!confirmDelete) return;
    const { taskId, columnId } = confirmDelete;
    try {
      await deleteTaskById(taskId);
      setBoards((prev) => prev.map((b) => {
        if (b.id !== activeId) return b;
        const { [taskId]: _omit, ...restTasks } = b.tasks;
        const updatedColumns = b.columns.map((c) => c.id === columnId ? { ...c, taskIds: c.taskIds.filter((id) => id !== taskId) } : c);
        return { ...b, tasks: restTasks, columns: updatedColumns };
      }));
    } catch (e) {
      console.error(e);
      setError((e as any)?.message ?? "Failed to delete task");
    } finally {
      setConfirmDelete(null);
    }
  }

  function onAddTask(columnId: string) {
    setEditTask(null);
    // open the modal with this column preselected
    setOpenTask(true);
    // CreateTaskDialog will read initial from state; we pass via props below
    _setPrefillColumn(columnId);
  }

  // local prefill state for column selection
  const [_prefillColumn, _setPrefillColumn] = useState<string | undefined>(undefined);

  // Column actions
  async function onAddColumn() {
    if (!activeBoard) return;
    try {
      const name = window.prompt("Column name?", "New Column")?.trim();
      if (!name) return;
      const order = activeBoard.columns.length;
      const created = await postCreateColumn(activeBoard.id, { name, order });
      setBoards((prev) => prev.map((b) => {
        if (b.id !== activeId) return b;
        return { ...b, columns: [...b.columns, { id: created.id, title: created.name, taskIds: [] }] };
      }));
    } catch (e) {
      console.error(e);
      setError((e as any)?.message ?? "Failed to create column");
    }
  }

  async function onRenameColumn(columnId: string) {
    if (!activeBoard) return;
    const current = activeBoard.columns.find((c) => c.id === columnId);
    const nextName = window.prompt("Rename column", current?.title ?? "");
    const name = nextName?.trim();
    if (!name || name === current?.title) return;
    try {
      await putUpdateColumn(columnId, { name });
      setBoards((prev) => prev.map((b) => b.id !== activeId ? b : ({
        ...b,
        columns: b.columns.map((c) => c.id === columnId ? { ...c, title: name } : c),
      })));
    } catch (e) {
      console.error(e);
      setError((e as any)?.message ?? "Failed to rename column");
    }
  }

  async function onDeleteColumn(columnId: string) {
    if (!activeBoard) return;
    const ok = window.confirm("Delete this column and its tasks?");
    if (!ok) return;
    try {
      await deleteColumnById(columnId);
      setBoards((prev) => prev.map((b) => {
        if (b.id !== activeId) return b;
        const col = b.columns.find((c) => c.id === columnId);
        const ids = new Set(col?.taskIds ?? []);
        const { columns, tasks } = b;
        const filteredColumns = columns.filter((c) => c.id !== columnId);
        const filteredTasks = Object.fromEntries(Object.entries(tasks).filter(([id]) => !ids.has(id)));
        return { ...b, columns: filteredColumns, tasks: filteredTasks };
      }));
    } catch (e) {
      console.error(e);
      setError((e as any)?.message ?? "Failed to delete column");
    }
  }

  return (
    <div className="flex h-[calc(100vh-56px)] w-full min-h-0 gap-4 overflow-hidden">
      <Sidebar
        activeId={activeId}
        onSelect={setActiveId}
        boards={boards}
        onCreateBoard={() => setOpenCreate(true)}
      />
      <section className="min-w-0 flex h-[calc(100vh-56px)] min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b bg-card/30 px-4 py-3">
          <h2 className="text-lg font-semibold">{activeBoard?.name ?? (loading ? "Loading..." : error ? "Error" : "No Boards")}</h2>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="gap-2 cursor-pointer" onClick={onAddColumn}>
              <Plus className="h-4 w-4" /> Add Column
            </Button>
            <Button size="sm" className="gap-2 cursor-pointer" onClick={() => setOpenTask(true)}>
              <Plus className="h-4 w-4" /> Add New Task
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Board actions">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => alert("Rename Board - TODO")}> 
                  Rename Board
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => alert("Delete Board - TODO")}> 
                  Delete Board
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-hidden px-4 py-4">
          {activeBoard ? (
            <KanbanBoard
              board={activeBoard}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
              onAddTask={onAddTask}
              onRenameColumn={onRenameColumn}
              onDeleteColumn={onDeleteColumn}
            />
          ) : null}
        </div>
      </section>

      <CreateBoardDialog
        open={openCreate}
        onOpenChange={setOpenCreate}
        onSubmit={handleCreateBoard}
      />
      {activeBoard ? (
        <CreateTaskDialog
          open={openTask}
          onOpenChange={(v) => { setOpenTask(v); if (!v) setEditTask(null); }}
          board={activeBoard}
          onSubmit={editTask ? handleEditTaskSubmit : handleCreateTask}
          isEdit={!!editTask}
          initial={editTask ? {
            columnId: editTask.columnId,
            title: activeBoard.tasks[editTask.taskId]?.title,
            content: activeBoard.tasks[editTask.taskId]?.content,
            priority: activeBoard.tasks[editTask.taskId]?.priority,
          } : _prefillColumn ? { columnId: _prefillColumn } : undefined}
          disableColumnSelect={!editTask && !!_prefillColumn}
        />
      ) : null}

      <ConfirmDialog
        open={!!confirmDelete}
        onOpenChange={(v) => { if (!v) setConfirmDelete(null); }}
        title="Delete task?"
        description="This action cannot be undone. The task will be removed from the board."
        confirmText="Delete"
        onConfirm={confirmDeleteTask}
      />
    </div>
  );
}
