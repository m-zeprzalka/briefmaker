"use client"

import { useDeferredValue, useMemo } from "react"
import { deriveTokens } from "@/lib/gen/derive"
import { buildFiles } from "@/lib/gen/files"
import { lintProject } from "@/lib/gen/lint"
import { useGen } from "@/lib/store"

/** Tokens, files and findings for the current project. Deferred so typing never waits for the preview. */
export function usePack() {
  const live = useGen((s) => s.project)
  const project = useDeferredValue(live)
  const tokens = useMemo(() => deriveTokens(project), [project])
  const files = useMemo(() => buildFiles(project, tokens), [project, tokens])
  const findings = useMemo(
    () => lintProject(project, tokens, files),
    [project, tokens, files]
  )
  return { project, tokens, files, findings }
}

/** Tokens only, straight from the live project: for controls that show derived colours. */
export function useTokens() {
  const project = useGen((s) => s.project)
  return useMemo(() => deriveTokens(project), [project])
}
