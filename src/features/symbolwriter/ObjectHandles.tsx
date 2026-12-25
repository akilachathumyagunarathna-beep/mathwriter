import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Moveable from 'react-moveable'
import { changed, editor } from './editorDom'

// the frame with handles around the picked picture, shape or equation
export default function ObjectHandles({ target }: { target: HTMLElement | null }) {
  const moveable = useRef<Moveable>(null)

  // keep the frame on the object while the page scrolls
  useEffect(() => {
    const page = editor()
    const follow = () => moveable.current?.updateRect()
    page.addEventListener('scroll', follow)
    return () => page.removeEventListener('scroll', follow)
  }, [])

  return createPortal(
    <Moveable
      ref={moveable}
      target={target}
      draggable
      rotatable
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