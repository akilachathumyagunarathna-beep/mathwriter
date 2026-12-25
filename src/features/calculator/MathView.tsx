import katex from 'katex'
import 'katex/dist/katex.min.css'

export default function MathView({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, { throwOnError: false })
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}