export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}

export function productImageSrc(fileName: string): string {
  return withBasePath(`/images/products/${fileName}`);
}

export function editorialImageSrc(fileName: string): string {
  return withBasePath(`/images/editorial/${fileName}`);
}

export function brandLogoSrc(): string {
  return withBasePath("/images/brand/dolphin-logo.png");
}
