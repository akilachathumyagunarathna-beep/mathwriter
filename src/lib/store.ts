import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Def = { code: string; note: string }

type State = {
  inputs: string[]
  setInputs: (inputs: string[]) => void
  defs: Def[] // saved variables and functions
  setDefs: (defs: Def[]) => void
}

export const useRows = create<State>()(
  persist(
    (set) => ({
      inputs: [''],
      setInputs: (inputs) => set({ inputs }),
      defs: [],
      setDefs: (defs) => set({ defs }),
    }),
    { name: 'mathwriter-rows' },
  ),
)