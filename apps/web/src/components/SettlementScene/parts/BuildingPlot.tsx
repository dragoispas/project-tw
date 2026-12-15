import type { ComponentType } from 'react';

import { cn } from 'cn';

import { plotClasses, plotIconClasses, plotImageClasses } from '../styles';

type IconProps = { className?: string };

type BuildingPlotProps = {
  label: string;
  level: number;
  constructing: boolean;
  selected: boolean;
  x: number;
  y: number;
  image: string | null;
  icon: ComponentType<IconProps> | null;
  onSelect: () => void;
};

export function BuildingPlot({
  label,
  level,
  constructing,
  selected,
  x,
  y,
  image,
  icon: Icon,
  onSelect,
}: BuildingPlotProps) {
  const name = constructing
    ? `${label}, level ${level}, under construction`
    : `${label}, level ${level}`;

  return (
    <button
      type="button"
      data-slot="button"
      className={cn(plotClasses, image ? plotImageClasses : plotIconClasses)}
      style={{ left: `${x}%`, top: `${y}%`, zIndex: selected ? 40 : Math.round(y) }}
      aria-pressed={selected}
      aria-label={name}
      onClick={onSelect}
    >
      {image ? (
        <img src={image} alt="" draggable={false} className="pointer-events-none h-full w-full object-contain" />
      ) : Icon ? (
        <Icon className="size-6" />
      ) : null}
    </button>
  );
}
