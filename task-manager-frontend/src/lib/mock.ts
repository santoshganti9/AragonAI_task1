import { Board } from "@/lib/types";

export const mockBoards: Board[] = [
  {
    id: "b1",
    name: "Platform Launch",
    columns: [
      { id: "c1", title: "Todo", taskIds: ["t1", "t2", "t3", "t4"] },
      { id: "c2", title: "Doing", taskIds: ["t5", "t6", "t7"] },
      { id: "c3", title: "Done", taskIds: ["t8", "t9", "t10"] },
    ],
    tasks: {
      t1: { id: "t1", title: "Build UI for onboarding flow", subtasks: [{ id: "s1", title: "Wireframe", done: false }] },
      t2: { id: "t2", title: "Build UI for search", subtasks: [{ id: "s2", title: "Search input", done: false }] },
      t3: { id: "t3", title: "Build settings UI", subtasks: [{ id: "s3", title: "Tabs", done: false }, { id: "s4", title: "Forms", done: false }] },
      t4: { id: "t4", title: "QA and test all major user journeys", subtasks: [{ id: "s5", title: "Smoke tests", done: false }] },
      t5: { id: "t5", title: "Design settings and search pages", subtasks: [{ id: "s6", title: "Mockups", done: true }] },
      t6: { id: "t6", title: "Add account management", subtasks: [{ id: "s7", title: "Auth", done: true }, { id: "s8", title: "RBAC", done: false }] },
      t7: { id: "t7", title: "Design onboarding flow", subtasks: [{ id: "s9", title: "Screens", done: false }] },
      t8: { id: "t8", title: "Conduct 5 wireframe tests", subtasks: [{ id: "s10", title: "Sessions", done: true }] },
      t9: { id: "t9", title: "Create wireframe prototype", subtasks: [{ id: "s11", title: "Prototype", done: true }] },
      t10: { id: "t10", title: "Review usability tests and iterate", subtasks: [{ id: "s12", title: "Notes", done: true }, { id: "s13", title: "Fixes", done: true }, { id: "s14", title: "Retest", done: true }] },
    },
  },
  {
    id: "b2",
    name: "Marketing Plan",
    columns: [
      { id: "c4", title: "Todo", taskIds: [] },
      { id: "c5", title: "Doing", taskIds: [] },
      { id: "c6", title: "Done", taskIds: [] },
    ],
    tasks: {},
  },
  {
    id: "b3",
    name: "Roadmap",
    columns: [
      { id: "c7", title: "Todo", taskIds: [] },
      { id: "c8", title: "Doing", taskIds: [] },
      { id: "c9", title: "Done", taskIds: [] },
    ],
    tasks: {},
  },
];
