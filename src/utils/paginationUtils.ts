import type { DaySchedule } from '../types/schedule';

export type SlideCount = 1 | 2 | 3;

export interface SchedulePage {
  pageNumber: number;
  totalPages: number;
  days: DaySchedule[];
  totalEvents: number;
}

export function paginateScheduleDays(
  days: DaySchedule[],
  targetSlideCount: SlideCount = 2
): SchedulePage[] {
  const visibleDays = days.filter((d) => d.isEnabled);

  if (visibleDays.length === 0) return [];

  if (targetSlideCount === 1) {
    return [
      {
        pageNumber: 1,
        totalPages: 1,
        days: visibleDays,
        totalEvents: visibleDays.reduce((acc, d) => acc + d.events.length, 0),
      },
    ];
  }

  let chunkedDays: DaySchedule[][] = [];

  if (targetSlideCount === 2) {
    const midpoint = Math.ceil(visibleDays.length / 2);
    chunkedDays = [visibleDays.slice(0, midpoint), visibleDays.slice(midpoint)];
  } else if (targetSlideCount === 3) {
    const chunkSize = Math.ceil(visibleDays.length / 3);
    chunkedDays = [
      visibleDays.slice(0, chunkSize),
      visibleDays.slice(chunkSize, chunkSize * 2),
      visibleDays.slice(chunkSize * 2),
    ];
  }

  const validPages = chunkedDays.filter((slice) => slice.length > 0);

  return validPages.map((pageDays, idx) => ({
    pageNumber: idx + 1,
    totalPages: validPages.length,
    days: pageDays,
    totalEvents: pageDays.reduce((acc, d) => acc + d.events.length, 0),
  }));
}