import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type RowsState = { inputs: string[]; setInputs: (inputs: string[]) => void }

export const useRows = create<RowsState>()(
  persist(
    (set) => ({
      inputs: [''],
      setInputs: (inputs) => set({ inputs }),
    }),
    { name: 'mathwriter-rows' },
  ),
)