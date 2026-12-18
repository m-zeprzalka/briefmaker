"use client"

import { create } from "zustand"
import type { Mode } from "@/lib/gen/derive"

type PreviewState = {
  tab: "site" | "files"
  path: string
  vp: "desktop" | "phone"
  /** null = the project's default theme. */
  mode: Mode | null
  replay: number
  /** Mobile sheet with the preview. */
  open: boolean
  setTab: (tab: PreviewState["tab"]) => void
  show: (path: string) => void
  setVp: (vp: PreviewState["vp"]) => void
  setMode: (mode: Mode | null) => void
  play: () => void
  setOpen: (open: boolean) => void
}

export const usePreview = create<PreviewState>()((set) => ({
  tab: "site",
  path: "BRIEF.md",
  vp: "desktop",
  mode: null,
  replay: 0,
  open: false,
  setTab: (tab) => set({ tab }),
  show: (path) => set({ tab: "files", path }),
  setVp: (vp) => set({ vp }),
  setMode: (mode) => set({ mode }),
  play: () => set((s) => ({ replay: s.replay + 1 })),
  setOpen: (open) => set({ open }),
}))
