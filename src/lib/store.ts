import { create } from 'zustand'

type RowsState = { inputs: string[]; setInputs: (inputs: string[]) => void }

export const useRows = create<RowsState>((set) => ({
  inputs: [''],
  setInputs: (inputs) => set({ inputs }),
}))