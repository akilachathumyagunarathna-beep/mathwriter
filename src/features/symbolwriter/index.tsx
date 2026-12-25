import type { Feature } from '../registry'

function SymbolWriter() {
  return <div className="p-4">Symbol Writer</div>
}

const feature: Feature = { id: 'symbolwriter', title: 'Symbol Writer', order: 2, Screen: SymbolWriter }

export default feature
