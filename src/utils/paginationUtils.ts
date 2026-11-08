import type { DaySchedule } from '../types/schedule';

export type SlideCount = 1 | 2 | 3;

export interface SchedulePage {
  pageNumber: number;
  totalPages: number;
  days: DaySchedule[];
  totalEvents: number;
}

/**
 * Calculează "greutatea vizuală" a unei zile pe afiș.
 * Spațiul ocupat de antetul zilei (padding + titlu) este echivalat vizual cu 1.5 ateliere.
 */
const getDayWeight = (day: DaySchedule) => day.events.length + 1.5;

export function paginateScheduleDays(
  days: DaySchedule[],
  targetSlideCount: SlideCount = 2
): SchedulePage[] {
  // 1. Filtrăm exclusiv zilele vizibile
  const visibleDays = days.filter((d) => d.isEnabled);

  if (visibleDays.length === 0) return [];

  if (targetSlideCount === 1 || visibleDays.length <= 1) {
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

  // 2. Împărțire algoritmică bazată pe volumul de evenimente
  if (targetSlideCount === 2) {
    let bestDiff = Infinity;
    let bestSplitIndex = 1;

    for (let i = 1; i < visibleDays.length; i++) {
      const weightLeft = visibleDays.slice(0, i).reduce((sum, d) => sum + getDayWeight(d), 0);
      const weightRight = visibleDays.slice(i).reduce((sum, d) => sum + getDayWeight(d), 0);
      const diff = Math.abs(weightLeft - weightRight);

      if (diff < bestDiff) {
        bestDiff = diff;
        bestSplitIndex = i;
      }
    }
    
    chunkedDays = [
      visibleDays.slice(0, bestSplitIndex),
      visibleDays.slice(bestSplitIndex),
    ];
  } else if (targetSlideCount === 3) {
    if (visibleDays.length < 3) {
      // Fallback dacă utilizatorul cere 3 slide-uri dar are doar 2 zile active
      chunkedDays = visibleDays.map((d) => [d]);
    } else {
      let bestVariance = Infinity;
      let bestI = 1;
      let bestJ = 2;

      for (let i = 1; i < visibleDays.length - 1; i++) {
        for (let j = i + 1; j < visibleDays.length; j++) {
          const w1 = visibleDays.slice(0, i).reduce((sum, d) => sum + getDayWeight(d), 0);
          const w2 = visibleDays.slice(i, j).reduce((sum, d) => sum + getDayWeight(d), 0);
          const w3 = visibleDays.slice(j).reduce((sum, d) => sum + getDayWeight(d), 0);
          
          const avg = (w1 + w2 + w3) / 3;
          // Varianța ne ajută să alegem distribuția cea mai "plată" pe cele 3 slide-uri
          const variance = Math.pow(w1 - avg, 2) + Math.pow(w2 - avg, 2) + Math.pow(w3 - avg, 2);

          if (variance < bestVariance) {
            bestVariance = variance;
            bestI = i;
            bestJ = j;
          }
        }
      }
      
      chunkedDays = [
        visibleDays.slice(0, bestI),
        visibleDays.slice(bestI, bestJ),
        visibleDays.slice(bestJ),
      ];
    }
  }

  // 3. Validare și asamblare
  const validPages = chunkedDays.filter((slice) => slice.length > 0);

  return validPages.map((pageDays, idx) => ({
    pageNumber: idx + 1,
    totalPages: validPages.length,
    days: pageDays,
    totalEvents: pageDays.reduce((acc, d) => acc + d.events.length, 0),
  }));
}