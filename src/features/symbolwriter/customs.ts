import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SM_BUILTIN } from './symbols'

type State = {
  items: Record<string, string> // '/myname' -> 'AKILA CHATHUMYA'
  setItems: (items: Record<string, string>) => void
}

export const useCustoms = create<State>()(
  persist(
    (set) => ({ items: {}, setItems: (items) => set({ items }) }),
    { name: 'mathwriter-shortcuts' },
  ),
)

export const allSymbols = (): Record<string, string> => ({ ...SM_BUILTIN, ...useCustoms.getState().items })

// returns an error message, or '' when the shortcut is fine
export function checkShortcut(key: string, text: unknown) {
  if (!/^\/\S+$/.test(key)) return 'Shortcut: no spaces, e.g. /myname'
  if (key in SM_BUILTIN) return `${key} is a built-in symbol`
  if (typeof text !== 'string' || !text) return 'Write the text to insert'
  return ''
}