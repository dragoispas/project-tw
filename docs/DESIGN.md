# Visual and Interface Design

## Purpose

This document defines the visual language, page structure, interface patterns, artwork direction, and design workflow for the game.

Detailed interaction rules remain in `docs/UX_FLOWS.md`. Game mechanics remain in their respective design documents. This document describes how those systems should be presented to the player.

## Product Character

The game targets a mature strategy audience and should feel like a medieval command table interpreted through a modern interface.

The intended experience is:

- Calm rather than flashy.
- Serious without becoming grim or difficult to read.
- Information-dense without feeling cluttered.
- Historically influenced without relying on parchment, ornamental frames, or fantasy effects.
- Precise and trustworthy, especially around resources, travel, provisions, operations, and combat.
- Easy to scan during routine management.
- Fluid when selecting settlements, inspecting troops, and issuing movement orders.

A mature interface does not require tiny text, dark colors, or excessive realism. Maturity should come from restraint, consistency, clarity, and respect for the player's time.

## Core Design Principles

### Clarity before decoration

Every screen should communicate:

1. What is happening?
2. Does anything require attention?
3. What can the player do next?
4. What will happen if the player confirms an action?

Artwork must support recognition and atmosphere without obscuring numbers, states, or controls.

### Stable context

Selecting a settlement, building, movement, or operation should not unnecessarily navigate away from the current screen. Contextual details and actions should normally appear in an inspector panel.

### Progressive disclosure

Important state is visible immediately. Detailed calculations, unit breakdowns, and secondary controls are available on demand.

Critical information must not exist only in a tooltip.

### Meaningful motion only

Animation should communicate selection, state change, direction, or spatial continuity. It must not exist merely to make the interface appear active.

### Consistent semantics

The same colors, icons, labels, and status treatments should mean the same thing throughout the game.

### Text and shape reinforce color

Friendly, hostile, warning, and disabled states must never rely on color alone. Use labels, icons, patterns, route styles, and borders as additional signals.

## Visual Direction

### Recommended palette

The existing warm off-white and muted green prototype is a suitable starting direction.

- Main canvas: warm off-white, approximately `#F6F3EC`
- Raised surface: white or near-white, approximately `#FFFEFB`
- Primary text: dark charcoal-green, approximately `#243024`
- Secondary text: muted gray-green, approximately `#667066`
- Borders and dividers: warm gray, approximately `#C8C2B4`
- Primary/player accent: forest green, approximately `#2F5D3A`
- Friendly or squad accent: muted slate blue, approximately `#4B6784`
- Hostile accent: restrained brick red, approximately `#98463E`
- Warning accent: ochre, approximately `#A66D1F`
- Neutral state: stone gray, approximately `#77766F`

These values are provisional design tokens, not final balance-independent branding. Every foreground and background combination must be contrast-tested before being locked.

Resource types may use recognizable accents, but labels and icons should remain visible:

- Food: grain or ochre
- Wood: brown
- Stone: cool gray
- Iron: dark blue-gray
- Gold: muted gold

Avoid highly saturated resource colors, bright gradients, glowing elements, and large areas of status color.

### Typography

Use no more than two type families:

- A restrained serif for major page titles and occasional section headings.
- A highly legible sans-serif for controls, body text, tables, timers, and resource values.

A suitable starting combination is Source Serif 4 with Source Sans 3, or a similar open-source pairing.

Use tabular numerals for:

- Resource totals
- Capacity values
- Production rates
- Coordinates
- Travel durations
- Server time
- Troop quantities
- Countdown timers

Use font size, weight, spacing, and placement to create hierarchy. Do not depend on decorative typefaces.

### Spacing and density

Use a consistent spacing scale based on 4 or 8 pixels.

The default desktop interface should be compact enough for strategy-game information density while preserving clear grouping and comfortable click targets.

- Related values remain close together.
- Sections are separated by spacing and subtle dividers.
- Cards should not be placed inside multiple layers of other cards.
- Repeated rows should use tables or structured lists rather than oversized cards.
- Controls should meet accessible pointer-target requirements even when the surrounding presentation is compact.

### Surfaces and borders

Prefer:

- Thin borders
- Subtle changes in surface color
- Restrained corner radii
- Very light elevation where needed

Avoid:

- Heavy drop shadows
- Decorative medieval borders
- Paper tears
- Fake wax seals
- Wood and stone textures behind text
- Excessive card nesting

## Application Shell

The desktop application should use a persistent shell.

### Top status bar

The top bar should contain:

- Current world
- Selected settlement
- Settlement switcher
- Food, wood, stone, iron, and gold
- Storage-capacity state
- Net food balance
- Authoritative server time
- Incoming-attack or detection warning
- Construction and recruitment activity indicators
- Notifications and account controls

Resource values should show `stored / capacity` where a capacity exists. Hover, focus, or expansion may reveal production per hour and time until full or empty.

Critical food deficits and incoming attacks must remain visible without requiring the player to open another page.

### Primary navigation

Recommended primary destinations:

- Settlement
- World
- Military
- Operations
- Reports
- Squad

Account and settings can remain secondary. Administrative navigation must be visually separated and shown only to authorized users.

### Main workspace

The central area displays the current page. It should preserve enough horizontal space for maps, structured lists, and timelines.

### Context inspector

A right-side inspector displays the currently selected:

- Settlement
- Building
- Movement
- Unit cohort
- Operation
- Battle-report element

The inspector should contain contextual actions and detailed state without forcing navigation or opening a modal.

On narrower screens, the inspector may become a drawer.

## Common Interface Patterns

### Status hierarchy

Use a consistent hierarchy:

- Critical: starvation in progress, incoming hostile arrival, invalid or failed action
- Warning: projected food deficit, insufficient provisions, damaged building, approaching deadline
- Active: construction, recruitment, travel, operation preparation
- Informational: capped resource, completed action, available upgrade
- Disabled: unavailable action with a visible explanation

Do not make all active processes look urgent.

### Tables and structured lists

Use structured rows for troops, movements, operations, reports, queues, and repeated building data.

Rows should support:

- Selection
- Sorting where useful
- Filtering
- Compact status indicators
- Keyboard focus
- A clear primary action
- Expansion or inspector details

Avoid presenting every repeated item as a large independent card.

### Cards

Cards are appropriate for:

- Building summaries
- A small number of active queues
- Important warnings
- High-level operation summaries

Cards should have one clear purpose and should not contain several unrelated workflows.

### Drawers and modals

Use inspectors or drawers for contextual information and short actions.

Use a full page or substantial workspace for complex flows such as creating an operation.

Reserve modal dialogs for:

- Destructive confirmation
- Irreversible launch confirmation
- Short decisions that must be resolved before continuing

### Forms

Forms should:

- Preserve entered values after a server rejection.
- Preview costs and outcomes before confirmation.
- Support direct numeric entry in addition to increment and decrement controls.
- State why a value is invalid.
- Display server-authoritative results after submission.
- Avoid confirmation prompts for harmless, easily reversible actions.

### Empty, loading, and error states

Every major panel needs:

- A useful empty state explaining what normally appears there
- A restrained loading state that preserves layout
- A recoverable error state with the failed action and next step

Avoid indefinite spinners and generic error messages.

## Settlement Overview

The settlement overview must answer “What is happening here?” without presenting every system at equal prominence.

### Recommended hierarchy

1. Settlement identity and urgent alerts
2. Resource and food state
3. Active construction and recruitment
4. Buildings and upgrades
5. Garrison and foreign support
6. Incoming and outgoing movements
7. Detailed worker and economic controls

### Settlement header

Show:

- Settlement name
- Coordinates
- Owner
- Terrain
- Headquarters tier
- Rename and settlement-switch controls where allowed

### Resource strip

Each resource should display:

- Icon and label
- Stored amount
- Capacity where applicable
- Net production per hour
- Time until full or empty when relevant

Food receives additional treatment:

- Production
- Upkeep
- Net balance
- Granary capacity
- Projected time until starvation

A progress bar can help communicate capacity, but it must be accompanied by exact values.

### Alerts

Urgent settlement alerts appear immediately below the header or resource strip:

- Starvation or projected starvation
- Incoming hostile movement
- Damaged or ruined building
- Stalled construction
- Recruitment blocked by resources

Alerts should state the consequence and link directly to the relevant control.

### Active work

Construction and recruitment queues should display:

- Current item
- Progress
- Completion estimate
- Assigned workers where applicable
- Pause or blocked state
- Compact view of subsequent queue entries

### Building registry

Because building placement is not a game mechanic, players should not need to locate a building inside a scenic town image.

Use a building grid or structured registry grouped into:

- Administration
- Economy and storage
- Military
- Defence and intelligence

Every enabled building appears from settlement creation. Unbuilt buildings remain visible and show construction requirements.

Each building entry should show:

- Illustration
- Name
- Exact level or unbuilt state
- Structural health
- Constructing, operational, damaged, or ruined state
- Current effect
- Next-level effect
- Upgrade, construct, repair, or inspect action

The exact numerical level must remain visible even when artwork uses only a few visual progression stages.

### Optional settlement illustration

A scenic settlement illustration may provide atmosphere and visibly develop with Headquarters tiers. It must remain secondary to the building registry and must never be the only way to access a building.

## Worker Allocation

Worker allocation should be a compact economic control rather than a separate visual minigame.

For each resource building show:

- Assigned workers
- Output per worker
- Building-efficiency multiplier
- Terrain multiplier
- Total output per hour
- Increment, decrement, and direct numeric controls

Resource buildings do not impose a worker cap. The interface should therefore avoid capacity-slot imagery.

The confirmation or preview state should show:

- Previous and new allocation
- Previous and new production rates
- Unassigned workers
- Construction progress changes where relevant
- Confirmation that reassignment does not create additional food upkeep

## Construction and Repair

The construction interface should make worker-hour behavior understandable.

Show:

- Upfront wood, stone, and iron cost
- Required worker-hours
- Completed and remaining worker-hours
- Assigned construction workers
- Estimated completion at the current allocation
- Food consumed by those workers
- Resource production lost while workers construct
- Pause, resume, and cancel controls
- Cancellation refund preview

Changing the worker allocation should immediately update the projected completion time.

Ruined buildings remain visible at their existing level, with a clear reconstruction state and explanation of disabled functions.

## Recruitment

Each military building should show:

- Building level
- Recruitment-speed benefit
- Available troop types
- Troop statistics
- Per-unit resource cost
- Food upkeep
- Training time
- Current queue

When quantity changes, immediately preview:

- Total cost
- Added food upkeep
- New settlement food balance
- Time until starvation if the new upkeep creates a deficit
- First and final completion estimates

Unit selection should use clear silhouettes and labels. Exact statistics must remain available without relying on icon recognition.

## World Map

The world map should prioritize settlements, routes, selection, and military information over decorative terrain.

### Map appearance

- Terrain uses subdued colors and low contrast.
- Settlement markers remain legible at every supported zoom level.
- Routes and selection states visually dominate terrain.
- Labels appear according to zoom level and relevance.
- Dense areas use clustering or controlled label reduction.

### Settlement states

Differentiate:

- Player-owned settlement
- Squad settlement
- Neutral settlement
- Foreign settlement
- Selected settlement
- Operation target
- Settlement with detected incoming activity

Use marker shape, border, icon, and label in addition to color.

### Map controls

Provide:

- Smooth pan and zoom
- Return-to-selected-settlement action
- Search by name or coordinates
- Layer and filter controls
- Incoming and outgoing movement filters
- Squad and ownership filters
- Optional watchtower-range overlay

The map must preserve selection while the player pans, zooms, opens an inspector, or adjusts filters.

### Settlement inspector

Selecting a settlement should show:

- Name and coordinates
- Owner and squad
- Known development information
- Distance
- Travel-time preview for selected troops
- Latest scouting information and timestamp
- Available attack, support, scout, operation, and detail actions

Information hidden by game rules must not be inferred or revealed by visual presentation.

## Unit Movement

Movement is a primary interface and should receive early dedicated prototyping.

“Fluid” means:

- Immediate selection feedback
- Smooth map navigation
- Stable context
- Fast route preview
- Synchronized map and list selection
- Minimal page changes
- Clear timing and state transitions

It does not mean continuously animated soldiers or decorative effects.

### Route presentation

Routes should communicate:

- Direction
- Origin
- Destination
- Movement type
- Current progress
- Selected state

Use a route line, directional treatment, and one progress marker. Different route styles may distinguish attack, support, relocation, return, and coordinated operation, but every style also requires an icon or label.

Avoid rendering marching troop sprites across the strategic map. They create clutter, imply inaccurate scale, and become distracting when many movements exist.

### Movement row

Every movement row should show:

- Movement type
- Origin and destination
- Troop summary
- Owner
- Departure
- Arrival or return time
- Remaining duration
- Carried provisions
- Time until provisions are exhausted
- Starvation or fatigue warning
- Operation membership
- Available recall or redirect action

Selecting a row highlights its map route. Selecting a route highlights and scrolls to its row.

### Movement inspector

The inspector contains:

- Full troop composition
- Route and distance
- Slowest unit
- Timing calculation
- Provision consumption
- Fatigue or starvation state
- Ownership, home, and current station
- Recall, redirect, or operation actions when permitted

### Movement animation

Movement progress can update at a restrained interval or when authoritative state is refreshed. A continuously animated marker is optional and must stop under reduced-motion preferences.

Do not animate every route simultaneously.

## Military Center

The military center should provide operational control across settlements.

Recommended views:

- Troops by current station
- Troops by home settlement
- Travelling cohorts
- Supporting cohorts
- Foreign support hosted by the player
- Incoming detections
- Food-upkeep obligations

Each cohort row should show:

- Unit composition
- Owner
- Home settlement
- Current station or destination
- Availability
- Lock or commitment reason
- Food source and provision state

Players should be able to filter and group by settlement, owner, movement state, troop class, and operation.

## Movement Composer

Relocation, support, attack, and operation contribution should share one consistent composition pattern.

Recommended structure:

1. Choose origin or current station
2. Choose destination or target
3. Select troop cohorts and quantities
4. Choose travel posture or rest behavior when applicable
5. Allocate provisions
6. Review arrival, supply, fatigue, and combat implications
7. Confirm

The map route and timing preview should update immediately as inputs change.

The provision control must clearly show:

- Recommended amount
- Selected amount
- Maximum available amount
- Expected duration
- Whether starvation begins before arrival or return
- Expected excess on arrival

Do not hide these calculations behind a tooltip.

## Operations

Operations require a dedicated workspace rather than a sequence of small modal dialogs.

### Operation center views

- Requests awaiting response
- Drafts led by the player
- Joined operations
- Launched operations
- Resolved operations

### Operation summary

Show:

- Objective
- Target
- Leader
- Beneficiary
- Arrival minute
- Commitment deadline
- Contributor and origin counts
- Player contribution
- Friendly aggregate according to permissions
- Provision or timing risk
- Current status and next action

### Operation timeline

Use a timeline to show:

- Draft creation
- Invitation and contribution period
- Commitment deadline
- Launch
- Contingent departures
- Coordinated arrival
- Resolution
- Return journeys

Coordinated contingents should appear as a group while preserving their separate origins, provisions, and troop ownership.

Irreversible launch consequences must be visible immediately before confirmation.

## Reports

Reports should be factual, structured, and explain outcomes.

### Report list

Support:

- Chronological grouping
- Read and unread state
- Filters for attack, defence, support, operation, raid, siege, and conquest
- Search by settlement or player
- Compact outcome and casualty summary

### Battle report

Recommended order:

1. Outcome and strategic consequence
2. Participants and settlements
3. Starting forces
4. Modifiers and important conditions
5. Casualties and survivors
6. Loot, damage, or conquest result
7. Return and provision consequences
8. Expandable detailed calculation

The interface should explain the main reasons for the result without exposing information the player is not entitled to see.

## Squad and Diplomacy

Squad interfaces should feel like planning tools, not social-media feeds.

Recommended sections:

- Members and roles
- Operation activity
- Support requests
- Shared reports or intelligence where permitted
- Compact communication area

Urgent operational requests should be separated from general conversation.

## Notifications

Notifications should be categorized by urgency and remain actionable.

Examples:

- Incoming attack detected
- Support request received
- Operation contribution requested
- Construction completed
- Recruitment completed
- Food deficit projected
- Starvation started
- Movement arrived
- Battle resolved

Notifications should link to the relevant settlement, movement, operation, or report.

Routine completion messages should not visually compete with hostile arrivals or starvation.

## Icons and Unit Silhouettes

Use one consistent icon family for interface actions. Lucide or a similarly restrained outline set is suitable for the initial implementation.

Use filled or stronger icons selectively for statuses requiring recognition at small sizes.

Unit icons should have distinct silhouettes:

- Spearman: long vertical spear
- Swordsman: broad shield and sword
- Archer: bow profile
- Scout: lightly equipped mounted silhouette
- Light cavalry: unarmored horse and rider
- Heavy cavalry: armored horse and rider
- Ram: long covered horizontal form
- Catapult: tall throwing arm

Icons must be accompanied by labels in selection and recruitment interfaces.

## Building Artwork

### Style

Recommended building artwork:

- Restrained 2D illustration
- Three-quarter or shallow isometric view
- Transparent background
- Consistent scale and camera angle
- Consistent top-left or upper-left light source
- Muted natural palette
- Strong silhouette
- Limited fine detail
- Readable at approximately 48 pixels
- Authored on a consistent 96- or 128-pixel canvas

Pixel art may create an unintended nostalgic or casual tone and becomes expensive when many detailed progression states are required. Highly rendered isometric artwork can similarly overstate the importance of city placement. Both approaches should be used only if deliberately chosen for the whole product.

### Building identity

Each building should have a recognizable primary silhouette:

- Headquarters: central multi-storey hall, banner, or council tower
- Warehouse: broad low structure, loading doors, crates, or lifting beam
- Granary: raised storehouse, grain silos, sacks, or vented roof
- Farm: fields, fencing, barn, and irrigation detail
- Lumber building: saw frame, timber stacks, and open work yard
- Stone quarry: exposed cut face, stone blocks, and lifting frame
- Iron mine: dark mine entrance, headframe, carts, or smelting detail
- Gold mine: timbered mine entrance with restrained gold identification
- Barracks: enclosed yard, weapon racks, and sturdy hall
- Archery range: long open yard, targets, and covered shooting line
- Stable: long low structure, fenced yard, and horse-related details
- Siege workshop: large open frame, crane, and partially assembled engine
- Wall: battlement section, gate, or reinforced defensive segment
- Watchtower: tall narrow silhouette with visible observation platform
- Noble building: formal hall, administrative banner, and finer masonry
- Market: awnings, stalls, carts, and an open central space

Do not depend on banners or color alone to distinguish buildings.

### Level progression

Do not create unique artwork for every numerical level.

Use approximately three visual stages:

- Basic
- Developed
- Advanced

Possible visual progression:

- Larger footprint
- Additional wing
- Improved roof
- More durable materials
- Higher tower
- Additional yard equipment
- Stronger fortification

The exact level remains visible as text and a level badge. A level-4 building may use the developed or advanced illustration while still displaying `Level 4`.

Reusable overlays can represent:

- Unbuilt
- Under construction
- Scaffolding
- Damaged
- Ruined
- Repairing
- Selected

### Asset workflow

For the prototype:

- Use simple monochrome silhouettes or restrained placeholders.
- Use interface icons rather than mixing unrelated building packs.
- Validate layout and recognition before commissioning detailed artwork.

For production:

- Create or commission one cohesive building set.
- Maintain a style guide for perspective, palette, light direction, canvas size, and detail density.
- Export optimized WebP or PNG assets at appropriate resolutions; use SVG only when the illustration style remains reliable and manageable as vector artwork.
- Record the source and license of every third-party asset.

Kenney, OpenGameArt, Game-icons.net, and commercial asset stores can provide prototypes or references, but their licenses and visual consistency must be reviewed individually. Do not combine asset packs with visibly different perspective, lighting, or rendering styles.

Generated artwork may be used for concept exploration, but inconsistent geometry, details, ownership terms, and progression states make unedited generated assets risky as final production art.

## Motion and Feedback

Recommended durations:

- Hover and press feedback: approximately 100–150ms
- Selection and small state changes: approximately 150–200ms
- Inspector or drawer transition: approximately 180–250ms
- Map pan and zoom: responsive and interruptible

Recommended motion:

- Selection highlight
- Inspector opening
- Progress update
- Route preview
- Queue item completion
- Short confirmation feedback

Avoid:

- Constantly pulsing resources
- Bouncing notifications
- Decorative particle effects
- Animated backgrounds
- Every route moving simultaneously
- Long page transitions
- Count-up animation every time resources refresh

Respect `prefers-reduced-motion` and ensure no interaction depends on animation.

## Sound

Sound is optional and should remain restrained.

Suitable uses:

- Important incoming warning
- Operation launch confirmation
- Construction or recruitment completion
- Battle report arrival

Routine clicks and resource changes should not create persistent noise. Every sound category requires independent volume control or muting.

## Responsive Design

The game should be desktop-first because maps, timelines, and coordinated operations benefit from width.

On narrower screens:

- Collapse primary navigation into a compact rail or menu.
- Convert the inspector to a drawer.
- Allow resource totals to scroll or collapse into a summary.
- Stack secondary settlement panels.
- Preserve exact values and warnings.
- Keep destructive and confirmation actions visible.

Do not solve small screens by simply shrinking text and controls.

The initial mobile experience may focus on status review, notifications, queue management, and simple responses rather than reproducing the full desktop command interface.

## Accessibility

Minimum expectations:

- Keyboard access to navigation, filters, map-adjacent lists, forms, and actions
- Visible focus states
- Semantic headings and landmarks
- Labels for every icon-only control
- Sufficient text and UI contrast
- No color-only communication
- Reduced-motion support
- Screen-reader alternatives for map information
- Accessible data tables or structured lists for movement and troop state
- Plain-language error and confirmation messages

The map cannot be the only method for selecting a settlement or movement. Searchable lists must provide equivalent access.

## Design Anti-Patterns

Avoid:

- A single long page containing every game system
- Requiring players to find buildings in scenic artwork
- Hiding critical numbers in tooltips
- One modal after another
- Confirming every harmless action
- Treating every active process as an urgent warning
- Tiny text justified as strategy-game density
- Excessive parchment and medieval decoration
- Overly dark interfaces that reduce readability
- Distinct art styles for different buildings
- Unique artwork for every warehouse or granary level
- Constant map and resource animation
- Movement represented only by color
- Unexplained icons
- Client-side previews presented as guaranteed outcomes when server state may change

## Recommended Design Sequence

### Phase 1: foundation

Define:

- Color tokens
- Typography
- Spacing
- Borders and surfaces
- Status semantics
- Icons
- Buttons, fields, rows, cards, tabs, and inspector patterns

### Phase 2: core wireframes

Create desktop wireframes for:

1. Settlement overview
2. World map with a selected settlement
3. Troop movement composer
4. Military center
5. Operation request and contribution
6. Battle report

Use realistic quantities and long labels rather than ideal placeholder content.

### Phase 3: movement prototype

Prototype:

- Map selection
- Route preview
- Movement-list synchronization
- Troop selection
- Provision allocation
- Arrival and fatigue preview
- Confirmation and recall

Validate this before investing heavily in illustration.

### Phase 4: settlement comprehension test

Ask testers to view the settlement overview briefly and answer:

- Which resource is closest to capacity?
- Is food production sufficient?
- What is currently being built?
- Are troops incoming or outgoing?
- How many troops are present?
- Which building can be upgraded next?

If these answers require opening several panels, the overview hierarchy needs revision.

### Phase 5: artwork proof

Produce one example each for:

- Headquarters
- Farm
- Barracks

Test them at full size and at the smallest UI size. Lock perspective, light direction, palette, detail density, and progression treatment before creating the entire set.

### Phase 6: complete visual system

After interaction testing:

- Complete the building set
- Complete unit silhouettes
- Add damage and construction overlays
- Refine responsive layouts
- Test accessibility and contrast
- Test performance with dense maps and many movements

## Initial Success Criteria

The design direction is working when:

- A player understands the settlement's urgent state within approximately five seconds.
- Resource caps and food pressure are visible without opening a management page.
- Troops at home, stationed elsewhere, travelling, and supporting another player are distinguishable.
- Selecting a movement connects its map route, timing, troops, provisions, and available actions.
- A player can preview the consequences of sending troops before confirming.
- Building identity is clear without depending on decorative settlement placement.
- Coordinated operations are easier to understand inside the game than in an external spreadsheet.
- The interface remains calm when many processes are active.
