import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useParams } from 'react-router'
import { SettlementScene, type SettlementBuilding } from '@components/SettlementScene'
import { useGame } from '@/game.js'
import { placeLabel } from '@/pieces.js'
import { paths } from '@/routes'
import { SettlementLegacy } from './SettlementLegacy'

declare module 'react' {
  interface HTMLAttributes<T> {
    focusgroup?: string
    focusgroupstart?: ''
  }
}

type SettlementView = 'village' | 'legacy'

// Underline marks the selected tab. Padding and weight stay put so the row does not shift.
const tabClass =
  'relative shrink-0 cursor-pointer appearance-none border-0 bg-transparent px-3 py-2 text-sm text-muted-foreground aria-selected:text-foreground after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-transparent aria-selected:after:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export function SettlementPage() {
  const game = useGame()
  const world = game.world
  const { settlementId } = useParams()
  const headingId = useId()
  const [view, setView] = useState<SettlementView>('village')
  const [tabStop, setTabStop] = useState<SettlementView>('village')
  const [selected, setSelected] = useState<SettlementBuilding | null>(null)
  const [focusGroup] = useState(
    () => typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'focusGroup'),
  )
  const villageRef = useRef<HTMLButtonElement>(null)
  const legacyRef = useRef<HTMLButtonElement>(null)

  if (!world) return <h1>Settlement</h1>

  const settlement = game.settlements.find((item) => item.id === settlementId)
  if (!settlement) {
    return (
      <>
        <p>Settlement not found</p>
        <Link to={paths.settlements}>Back to settlements</Link>
      </>
    )
  }

  const spot = game.mapSettlements.find((candidate) => candidate.id === settlement.id)
  const settlementTitle = spot ? placeLabel(settlement.name, spot.x, spot.y) : settlement.name
  const tabs = [
    { id: 'village' as const, label: 'Village', ref: villageRef },
    { id: 'legacy' as const, label: 'Legacy view', ref: legacyRef },
  ]

  // Legacy view is much taller than the village, so a tab is chosen on click or Enter,
  // not when arrow keys move focus. Browsers without focusgroup get that arrow behavior here.
  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (focusGroup) return
    const order = [villageRef, legacyRef]
    const keys: SettlementView[] = ['village', 'legacy']
    const index = order.findIndex((item) => item.current === event.currentTarget)
    if (index < 0) return
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % order.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + order.length - 1) % order.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = order.length - 1
    else return
    event.preventDefault()
    setTabStop(keys[next]!)
    order[next]!.current?.focus()
  }

  function select(next: SettlementView) {
    setView(next)
    setTabStop(next)
  }

  return (
    <>
      {game.actionError && <p role="alert">{game.actionError}</p>}
      <section aria-labelledby={headingId}>
        <h1 id={headingId}>{settlementTitle}</h1>
        <div
          role="tablist"
          aria-label="Settlement views"
          focusgroup="tablist nomemory"
          className="mt-3 flex flex-nowrap gap-2"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              ref={tab.ref}
              id={`${headingId}-${tab.id}-tab`}
              type="button"
              data-slot="button"
              role="tab"
              aria-selected={view === tab.id}
              tabIndex={focusGroup ? undefined : tabStop === tab.id ? 0 : -1}
              focusgroupstart={view === tab.id ? '' : undefined}
              className={tabClass}
              onClick={() => select(tab.id)}
              onKeyDown={onTabKeyDown}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {view === 'village' ? (
          <div role="tabpanel" id={`${headingId}-village-panel`} aria-labelledby={`${headingId}-village-tab`} className="mt-4">
            <SettlementScene settlement={settlement} selected={selected} onSelect={setSelected} />
          </div>
        ) : (
          <div role="tabpanel" id={`${headingId}-legacy-panel`} aria-labelledby={`${headingId}-legacy-tab`} className="mt-4">
            <SettlementLegacy settlement={settlement} />
          </div>
        )}
      </section>
    </>
  )
}
