"use client"

import { toast } from "sonner"
import { exampleProject } from "@/lib/gen/example"
import { usePreview } from "@/lib/gen/ui-store"
import { useGen } from "@/lib/store"

/** Fill the wizard with the sample project. Undo brings back whatever was there. */
export function loadExample() {
  const s = useGen.getState()
  const prev = { project: s.project, step: s.step, visited: s.visited }
  s.load(exampleProject(s.project.mode))
  usePreview.setState({ tab: "site", path: "BRIEF.md" })
  toast("Wczytano przykład: Palarnia Wtorek", {
    action: { label: "Cofnij", onClick: () => useGen.setState(prev) },
  })
}
