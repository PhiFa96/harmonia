import type { HistoryEraId, HistoryStop } from '@harmonia/content';
import { historyStops } from '@harmonia/content/history-journey';

export const findStation = (id: string | undefined): HistoryStop | undefined =>
  historyStops.find((stop) => stop.id === id);

/** Die nächste noch nicht beendete Station, von `after` aus durch die Zeit; `null`, wenn alle beendet sind */
export function nextStation(
  visited: readonly HistoryEraId[],
  after?: HistoryEraId,
): HistoryEraId | null {
  const start = historyStops.findIndex(({ id }) => id === after) + 1;
  const ahead = [...historyStops.slice(start), ...historyStops.slice(0, start)];
  return ahead.find(({ id }) => !visited.includes(id))?.id ?? null;
}
