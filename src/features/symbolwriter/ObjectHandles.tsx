import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Moveable from 'react-moveable'
import { changed } from './editorDom'

// the frame with handles around the picked picture, shape or equation
export default function ObjectHandles({ target }: { target: HTMLElement | null }) {
  const moveable = useRef<Moveable>(null)

 // keep the frame on the object while anything scrolls
useEffect(() => {
  const follow = () => moveable.current?.updateRect()
  window.addEventListener('scroll', follow, true)
  return () => window.removeEventListener('scroll', follow, true)
}, [])

// and after every redraw
useEffect(() => {
  const id = requestAnimationFrame(() => moveable.current?.updateRect())
  return () => cancelAnimationFrame(id)
})

  return createPortal(
    <Moveable
      ref={moveable}
      target={target}
      draggable
      rotatable={!target?.classList.contains('eq')}
      resizable={!target?.classList.contains('eq')}
      keepRatio
      origin={false}
      onDrag={(e) => { e.target.style.transform = e.transform }}
      onRotate={(e) => { e.target.style.transform = e.drag.transform }}
      onResize={(e) => {
        e.target.style.width = `${e.width}px`
        e.target.style.transform = e.drag.transform
      }}
      onDragEnd={changed}
      onRotateEnd={changed}
      onResizeEnd={changed}
    />,
    document.body,
  )
}