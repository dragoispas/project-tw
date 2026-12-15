import { castleImage, settlementLayout } from '@/assets/settlement_2d';
import { buildingLevels } from '@/pieces';

import { plotPosition } from './layout';
import { BuildingPlot } from './parts/BuildingPlot';
import { SelectionReadout } from './parts/SelectionReadout';
import { placeholderIcons } from './placeholders';
import { sceneLayoutClasses, sceneScrollClasses, sceneStageClasses } from './styles';
import type { SettlementSceneProps } from './types';

export function SettlementScene({ settlement, selected, onSelect }: SettlementSceneProps) {
  const ordered = [...buildingLevels].sort(
    (left, right) => plotPosition[left[0]].y - plotPosition[right[0]].y,
  );
  const selectedEntry = buildingLevels.find(([kind]) => kind === selected) ?? null;

  return (
    <div className={sceneLayoutClasses}>
      <div className={sceneScrollClasses}>
        <div className={sceneStageClasses}>
          <img
            src={settlementLayout}
            alt=""
            className="pointer-events-none block h-auto w-full"
          />
          {ordered.map(([kind, label]) => (
            <BuildingPlot
              key={kind}
              label={label}
              level={settlement.buildings[kind]}
              constructing={settlement.projects.some((project) => project.kind === kind)}
              selected={selected === kind}
              x={plotPosition[kind].x}
              y={plotPosition[kind].y}
              image={kind === 'headquarters' ? castleImage(settlement.buildings.headquarters) : null}
              icon={kind === 'headquarters' ? null : placeholderIcons[kind]}
              onSelect={() => onSelect(kind)}
            />
          ))}
        </div>
      </div>
      <SelectionReadout
        label={selectedEntry?.[1] ?? null}
        level={selected == null ? null : settlement.buildings[selected]}
        constructing={selected != null && settlement.projects.some((project) => project.kind === selected)}
      />
    </div>
  );
}
