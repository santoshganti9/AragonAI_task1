export type Subtask = {
  id: string;
  title: string;
  done: boolean;
};

export type Task = {
  id: string;
  title: string;
  content?: string;
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  subtasks?: Subtask[];
};

export type Column = {
  id: string;
  title: string;
  taskIds: string[];
};

export type Board = {
  id: string;
  name: string;
  columns: Column[];
  tasks: Record<string, Task>;
  users?: string[];
  themeColor?: string; // e.g., "zinc", "violet", hex, etc.
};

export type User = {
  id: string;
  name: string;
};

export type NewBoardInput = {
  name: string;
  columns: string[]; // column titles
  users: string[]; // user ids
  themeColor: string;
};
