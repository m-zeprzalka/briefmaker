"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { BlockId, DirectionId, KindId } from "@/lib/gen/catalog"
import {
  defaultProject,
  hydrate,
  withDirection,
  withKind,
  type Project,
} from "@/lib/gen/model"
import type { StepId } from "@/lib/gen/steps"

type GenState = {
  project: Project
  step: StepId
  visited: StepId[]
  /** False until localStorage has been read; the UI renders defaults until then. */
  ready: boolean

  set: <K extends keyof Project>(key: K, value: Project[K]) => void
  patch: (part: Partial<Project>) => void
  setKind: (kind: KindId) => void
  setDirection: (d: DirectionId) => void
  toggleBlock: (id: BlockId, on: boolean) => void
  orderBlocks: (ids: BlockId[]) => void
  setPurpose: (id: BlockId, purpose: string) => void
  setCopy: (id: BlockId, key: string, value: string) => void
  goTo: (step: StepId) => void
  load: (project: Project) => void
  reset: () => void
}

export const useGen = create<GenState>()(
  persist(
    (set) => ({
      project: defaultProject(),
      step: "projekt",
      visited: ["projekt"],
      ready: false,

      set: (key, value) =>
        set((s) => ({ project: { ...s.project, [key]: value } })),
      patch: (part) => set((s) => ({ project: { ...s.project, ...part } })),
      setKind: (kind) => set((s) => ({ project: withKind(s.project, kind) })),
      setDirection: (d) =>
        set((s) => ({ project: withDirection(s.project, d) })),
      toggleBlock: (id, on) =>
        set((s) => ({
          project: {
            ...s.project,
            blocks: s.project.blocks.map((b) =>
              b.id === id ? { ...b, on } : b
            ),
          },
        })),
      orderBlocks: (ids) =>
        set((s) => {
          const by = new Map(s.project.blocks.map((b) => [b.id, b]))
          const next = ids.map((id) => by.get(id)!).filter(Boolean)
          const rest = s.project.blocks.filter((b) => !ids.includes(b.id))
          return { project: { ...s.project, blocks: [...next, ...rest] } }
        }),
      setPurpose: (id, purpose) =>
        set((s) => ({
          project: {
            ...s.project,
            blocks: s.project.blocks.map((b) =>
              b.id === id ? { ...b, purpose } : b
            ),
          },
        })),
      setCopy: (id, key, value) =>
        set((s) => ({
          project: {
            ...s.project,
            blocks: s.project.blocks.map((b) =>
              b.id === id ? { ...b, copy: { ...b.copy, [key]: value } } : b
            ),
          },
        })),
      goTo: (step) =>
        set((s) => ({
          step,
          visited: s.visited.includes(step) ? s.visited : [...s.visited, step],
        })),
      load: (project) =>
        set({ project, step: "projekt", visited: ["projekt"] }),
      reset: () =>
        set({
          project: defaultProject(),
          step: "projekt",
          visited: ["projekt"],
        }),
    }),
    {
      name: "opds-generator-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({
        project: s.project,
        step: s.step,
        visited: s.visited,
      }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GenState>
        return {
          ...current,
          project: hydrate(p.project),
          step: p.step ?? current.step,
          visited: Array.isArray(p.visited) ? p.visited : current.visited,
        }
      },
      onRehydrateStorage: () => () => useGen.setState({ ready: true }),
    }
  )
)

export const useProject = <T>(pick: (p: Project) => T) =>
  useGen((s) => pick(s.project))
