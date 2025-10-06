"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NewBoardInput } from "@/lib/types";
import { Plus } from "lucide-react";

const DEFAULT_COLS = ["Todo", "Doing", "Done"];
const COLORS = ["zinc", "violet", "indigo", "emerald", "rose", "orange"];

export function CreateBoardDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (input: NewBoardInput) => void;
}) {
  const [name, setName] = useState("");
  const [columns, setColumns] = useState<string[]>(DEFAULT_COLS);
  const [themeColor, setThemeColor] = useState<string>(COLORS[0]);

  function addColumn() {
    setColumns((prev) => [...prev, "New Column"]);
  }
  function updateColumn(i: number, value: string) {
    setColumns((prev) => prev.map((c, idx) => (idx === i ? value : c)));
  }
  function removeColumn(i: number) {
    setColumns((prev) => prev.filter((_, idx) => idx !== i));
  }

  function handleCreate() {
    const trimmed = name.trim();
    const colTitles = columns.map((c) => c.trim()).filter(Boolean);
    if (!trimmed || colTitles.length === 0) return;
    onSubmit({ name: trimmed, columns: colTitles, users: [], themeColor });
    // reset after submit
    setName("");
    setColumns(DEFAULT_COLS);
    setThemeColor(COLORS[0]);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Board</DialogTitle>
          <DialogDescription>Define board name, initial columns, and theme.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="board-name">Board name</Label>
            <Input id="board-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Platform Launch" />
          </div>

          <div className="space-y-2">
            <Label>Initial columns</Label>
            <div className="space-y-2">
              {columns.map((c, i) => (
                <div className="flex items-center gap-2" key={i}>
                  <Input value={c} onChange={(e) => updateColumn(i, e.target.value)} />
                  <Button type="button" variant="ghost" onClick={() => removeColumn(i)}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button type="button" variant="secondary" size="sm" onClick={addColumn} className="gap-2">
                <Plus className="h-4 w-4" /> Add Column
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Color theme</Label>
            <Select value={themeColor} onValueChange={setThemeColor}>
              <SelectTrigger>
                <SelectValue placeholder="Select a color" />
              </SelectTrigger>
              <SelectContent>
                {COLORS.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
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
            Create Board
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
