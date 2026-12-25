import type { Feature } from '../registry'

function Settings() {
  return <div className="p-4">Settings</div>
}

const feature: Feature = { id: 'settings', title: 'Settings', order: 3, Screen: Settings }

export default feature
