import type { ImgHTMLAttributes } from "react";

export type ImageLayout =
  | "constrained"
  | "full-width"
  | "fixed"
  | "cover"
  | "none";

export type ImageSource =
  | string
  | { src: string; width?: number; height?: number };

export interface ImageProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "alt"
> {
  src: ImageSource;
  alt: string;
  layout?: ImageLayout;
}
