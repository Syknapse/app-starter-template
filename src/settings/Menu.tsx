// The ☰ menu: Back up, Update, and Sign out, with when this version was built.
import { Sheet } from '@/ui/Sheet.tsx'
import { Close } from '@/ui/icons.tsx'
import { IconButton } from '@/ui/IconButton.tsx'
import './Menu.css'

export function Menu({
  app,
  updateReady,
  backupMessage,
  onBackUp,
  onUpdate,
  onSignOut,
  onClose,
}: {
  app: string
  updateReady: boolean
  backupMessage?: string
  onBackUp: () => void
  onUpdate: () => void
  onSignOut: () => void
  onClose: () => void
}) {
  return (
    <Sheet label="Menu" onClose={onClose} kind="side">
      <nav className="menu" aria-label="Menu">
        <IconButton className="menu-close" label="Close the menu" onClick={onClose}>
          <Close />
        </IconButton>
        <button className="menu-item" onClick={onBackUp}>
          <span className="menu-name">Back up</span>
          <span className="menu-sub" role="status">
            {backupMessage ?? 'Save everything as a file'}
          </span>
        </button>
        <button className="menu-item" aria-disabled={!updateReady} onClick={onUpdate}>
          <span className="menu-name">Update</span>
          <span className="menu-sub">{updateReady ? 'A new version is ready' : 'Up to date'}</span>
        </button>
        <div className="menu-end">
          <button className="menu-item" onClick={onSignOut}>
            <span className="menu-name">Sign out</span>
          </button>
          <p className="menu-version">
            {app}, updated{' '}
            {new Date(__BUILT__).toLocaleDateString(undefined, {
              dateStyle: 'long',
              timeZone: 'UTC',
            })}
          </p>
        </div>
      </nav>
    </Sheet>
  )
}
