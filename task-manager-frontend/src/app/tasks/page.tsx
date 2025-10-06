import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const dynamic = "force-static";

export default function TasksPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create Task</CardTitle>
            <CardDescription>Add a new task to your list</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" placeholder="e.g., Design UI for Tasks" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea id="desc" placeholder="Optional details..." rows={4} />
              </div>
              <div className="flex justify-end">
                <Button type="submit">Add Task</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>My Tasks</CardTitle>
            <CardDescription>Preview of tasks (static for now)</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {[
                { id: 1, title: "Set up project", desc: "Next.js + Tailwind + shadcn" },
                { id: 2, title: "Define data model", desc: "Task fields & status" },
                { id: 3, title: "Build UI", desc: "List, filters, CRUD" },
              ].map((t) => (
                <li key={t.id} className="rounded-md border p-3">
                  <div className="font-medium leading-none">{t.title}</div>
                  <div className="text-sm text-muted-foreground">{t.desc}</div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
