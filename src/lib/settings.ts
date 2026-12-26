import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type State = {
  theme: 'dark' | 'light'
  angle: 'RAD' | 'DEG'
  digits: number
  grid: boolean
  change: (part: Partial<Omit<State, 'change'>>) => void
}

export const useSettings = create<State>()(
  persist(
    (set) => ({ theme: 'dark', angle: 'RAD', digits: 10, grid: true, change: (part) => set(part) }),
    { name: 'mathwriter-settings' },
  ),
)