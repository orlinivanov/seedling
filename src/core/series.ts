import type { z } from "zod";
import { closePointSchema, type IsoDate } from "./schemas";

export type ClosePoint = z.infer<typeof closePointSchema>;

/** Last close on or before `date`. Throws when every point is later. */
export function closeOn(series: readonly ClosePoint[], date: IsoDate): number {
  let match: ClosePoint | null = null;
  for (const point of series) {
    if (point.date <= date && (match === null || point.date >= match.date)) {
      match = point;
    }
  }
  if (match === null) {
    throw new Error(`No close on or before ${date}`);
  }
  return match.close;
}
