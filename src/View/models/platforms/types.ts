import type { ModelOptions } from "../types";

export type PlatformVariant = "circle" | "heart" | "irregular" | "rectangle" | "curvy";
export type PlatformOptions = Partial<Omit<ModelOptions, "asset"> & { variant: PlatformVariant }>;