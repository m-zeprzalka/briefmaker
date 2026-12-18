"use client"

import { stepById, stepIndex, steps, type StepId } from "@/lib/gen/steps"
import { usePreview } from "@/lib/gen/ui-store"
import { useGen } from "@/lib/store"

/** Steps that change nothing on the mock page: the preview shows their file instead. */
const QUIET: StepId[] = ["technologia", "jakosc", "pakiet"]

/** Move the wizard to a step, point the preview at the file it writes, and bring the form into view. */
export function goToStep(step: StepId) {
  const prev = useGen.getState().step
  useGen.getState().goTo(step)
  const path = stepById(step).files[0]
  if (QUIET.includes(step)) usePreview.setState({ tab: "files", path })
  else
    usePreview.setState(QUIET.includes(prev) ? { tab: "site", path } : { path })
  const top = document.getElementById("kreator")
  if (top && top.getBoundingClientRect().top < 0)
    top.scrollIntoView({ block: "start" })
}

export function goBy(delta: number) {
  const i = stepIndex(useGen.getState().step) + delta
  if (i >= 0 && i < steps.length) goToStep(steps[i].id)
}
