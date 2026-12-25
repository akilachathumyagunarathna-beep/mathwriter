import type { ComponentType } from 'react'

export type Feature = {
  id: string
  title: string
  order: number
  Screen: ComponentType
}

const modules = import.meta.glob<{ default: Feature }>('./*/index.{ts,tsx}', { eager: true })

export const features = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order)
