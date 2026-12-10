import fs from "node:fs";
import path from "node:path";
import type { CatalogStar } from "@/lib/astronomy/types";
import catalogMetadata from "../../../data/astro/bright-stars.meta.json";
import { DEFAULT_READING_MAX_MAGNITUDE, recordedFaintStars } from "@/lib/readings/coverage";

let cachedCatalog: CatalogStar[] | null = null;

export const ASTRO_SOURCE_LABEL = catalogMetadata.sourceLabel;
export const ASTRO_CATALOG_VERSION = catalogMetadata.catalogVersion;
export const ASTRO_ENGINE_NAME = "local-horizontal-transform-v1";

function loadCatalog(): CatalogStar[] {
  if (cachedCatalog) {
    return cachedCatalog;
  }

  const filePath = path.join(process.cwd(), "data", "astro", "bright-stars.json");
  const raw = fs.readFileSync(filePath, "utf8");
  cachedCatalog = JSON.parse(raw) as CatalogStar[];
  return cachedCatalog;
}

export function getBrightStarCatalog(maxMagnitude = DEFAULT_READING_MAX_MAGNITUDE) {
  const recorded = new Set(recordedFaintStars(maxMagnitude));
  return loadCatalog()
    .filter((star) => star.magnitude <= maxMagnitude || recorded.has(star.hipId))
    .sort((a, b) => a.magnitude - b.magnitude);
}
