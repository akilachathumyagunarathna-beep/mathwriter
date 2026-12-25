const svg = (body: string) =>
  `<svg width="100%" viewBox="0 0 100 100" fill="none" stroke="#0f172a" stroke-width="1.5">${body}</svg>`

export const SHAPES: [name: string, icon: string, svg: string][] = [
  ['Line', '╱', svg('<path d="M5 50H95"/>')],
  ['Arrow', '→', svg('<path d="M5 50H95M83 42L95 50L83 58"/>')],
  ['Rectangle', '▭', svg('<rect x="5" y="20" width="90" height="60"/>')],
  ['Circle', '○', svg('<circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="1.5"/>')],
  ['Triangle', '△', svg('<path d="M50 8L94 90H6Z"/>')],
  ['Right triangle', '◺', svg('<path d="M10 10V90H90Z M10 80H20V90"/>')],
  ['Axes', '┼', svg('<path d="M5 50H95M50 95V5M89 46L95 50L89 54M46 11L50 5L54 11"/>')],
]