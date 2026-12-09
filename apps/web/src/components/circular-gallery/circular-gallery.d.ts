import type { ComponentType, ReactNode } from "react";

export interface CircularGalleryItem {
  image: string;
  text?: string;
  description?: string;
  alt?: string;
  [key: string]: unknown;
}

export interface CircularGalleryProps {
  items?: CircularGalleryItem[];
  bend?: number;
  textColor?: string;
  borderRadius?: number;
  font?: string;
  fontUrl?: string;
  scrollSpeed?: number;
  scrollEase?: number;
  itemSize?: number;
  itemAspect?: number;
  gap?: number;
  wave?: number;
  fadeEdges?: number;
  shadow?: number;
  grayscale?: boolean;
  showTitles?: boolean;
  snap?: boolean;
  autoScroll?: number;
  openOnClick?: boolean;
  intro?: boolean;
  onItemClick?: (item: CircularGalleryItem, index: number) => void;
  onActiveChange?: (index: number) => void;
  onOpenChange?: (open: boolean) => void;
  overlay?: ReactNode;
  dpr?: number;
  className?: string;
  style?: React.CSSProperties;
}

declare const CircularGallery: ComponentType<CircularGalleryProps>;
export default CircularGallery;
