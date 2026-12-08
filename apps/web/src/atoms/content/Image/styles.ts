import type { ImageLayout } from "./types";

export interface ImageLayoutStyle {
  width?: string;
  height?: string;
  maxWidth?: string;
  aspectRatio?: string;
}

const layoutClasses: Record<ImageLayout, string> = {
  constrained: "w-full h-auto",
  "full-width": "w-full h-auto",
  fixed: "max-w-none",
  cover: "size-full object-cover",
  none: "",
};

export function imageLayoutClasses(
  layout: ImageLayout = "constrained",
): string {
  return layoutClasses[layout];
}

export function imageLayoutStyle(
  layout: ImageLayout,
  width?: number,
  height?: number,
): ImageLayoutStyle {
  const ratio = width && height ? `${width} / ${height}` : undefined;

  switch (layout) {
    case "constrained":
      return { maxWidth: width ? `${width}px` : undefined, aspectRatio: ratio };
    case "full-width":
      return { aspectRatio: ratio };
    case "fixed":
      return {
        width: width ? `${width}px` : undefined,
        height: height ? `${height}px` : undefined,
      };
    case "cover":
    case "none":
      return {};
  }
}
