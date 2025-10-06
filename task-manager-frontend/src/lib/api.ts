import { API_BASE } from "@/lib/config";

// Backend shapes
export type BackendBoard = {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
  columns: Array<{ id: string; name: string }>;
};

export async function getBoards(): Promise<BackendBoard[]> {
  const res = await fetch(`${API_BASE}/api/boards`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch boards: ${res.status}`);
  const data = await res.json();
  // data = { boards: BackendBoard[] }
  return (data?.boards ?? []) as BackendBoard[];
}

export async function postCreateBoard(payload: { name: string; columns?: string[] }) {
  const res = await fetch(`${API_BASE}/api/boards`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to create board: ${res.status}`);
  return (await res.json()) as BackendBoard;
}

// Tasks
export type BackendTask = {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  content: string | null;
  status: string | null; // column name
  priority: "low" | "medium" | "high" | "urgent";
  createdAt: string;
  updatedAt: string;
};

export async function postCreateTask(payload: {
  boardId: string;
  columnId?: string;
  status?: string;
  title: string;
  content?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
}): Promise<BackendTask> {
  const res = await fetch(`${API_BASE}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      boardId: payload.boardId,
      columnId: payload.columnId,
      status: payload.status,
      title: payload.title,
      content: payload.content,
      priority: payload.priority ? (payload.priority.toLowerCase() as "low" | "medium" | "high" | "urgent") : undefined,
    }),
  });
  if (!res.ok) throw new Error(`Failed to create task: ${res.status}`);
  const data = await res.json();
  return data as BackendTask;
}

export async function putUpdateTask(id: string, payload: {
  title?: string;
  content?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  columnId?: string;
  status?: string;
  order?: number;
}): Promise<BackendTask> {
  const res = await fetch(`${API_BASE}/api/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: payload.title,
      content: payload.content,
      priority: payload.priority ? (payload.priority.toLowerCase() as "low" | "medium" | "high" | "urgent") : undefined,
      columnId: payload.columnId,
      status: payload.status,
      order: typeof payload.order === "number" ? payload.order : undefined,
    }),
  });
  if (!res.ok) throw new Error(`Failed to update task: ${res.status}`);
  return (await res.json()) as BackendTask;
}

export async function deleteTaskById(id: string): Promise<{ message: string; deletedTaskId: string }> {
  const res = await fetch(`${API_BASE}/api/tasks/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Failed to delete task: ${res.status}`);
  return (await res.json()) as { message: string; deletedTaskId: string };
}

// Columns
export type BackendColumn = {
  id: string;
  name: string;
  order: number;
  boardId: string;
  updatedAt?: string;
};

export async function postCreateColumn(boardId: string, payload: { name: string; order?: number }): Promise<BackendColumn> {
  const res = await fetch(`${API_BASE}/api/boards/${boardId}/columns`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to create column: ${res.status}`);
  return (await res.json()) as BackendColumn;
}

export async function putUpdateColumn(id: string, payload: { name?: string; order?: number }): Promise<{
  id: string; name: string; order: number; boardId: string; updatedAt: string;
}> {
  const res = await fetch(`${API_BASE}/api/columns/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to update column: ${res.status}`);
  return (await res.json()) as { id: string; name: string; order: number; boardId: string; updatedAt: string };
}

export async function deleteColumnById(id: string): Promise<{ message: string; deletedColumnId: string; boardId: string }> {
  const res = await fetch(`${API_BASE}/api/columns/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Failed to delete column: ${res.status}`);
  return (await res.json()) as { message: string; deletedColumnId: string; boardId: string };
}

// Board tasks listing
export type BoardTaskItem = {
  id: string;
  title: string;
  content: string | null;
  status: string | null; // column name
  priority: "low" | "medium" | "high" | "urgent";
  createdAt: string;
  updatedAt: string;
};

export async function getBoardTasks(boardId: string, opts?: { status?: string }): Promise<BoardTaskItem[]> {
  const qs = opts?.status ? `?status=${encodeURIComponent(opts.status)}` : "";
  const res = await fetch(`${API_BASE}/api/boards/${boardId}/tasks${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.status}`);
  const data = await res.json();
  // { boardId, tasks: BoardTaskItem[] }
  return (data?.tasks ?? []) as BoardTaskItem[];
}
