import {
  format,
  addDays,
  parseISO,
  getDate,
  isMonday,
  nextMonday,
  isSameMonth,
  isSameYear,
  getYear,
} from 'date-fns';
import { ro } from 'date-fns/locale';
import type { DaySchedule } from '../types/schedule';

export function getDefaultWeekStartDate(): string {
  const today = new Date();
  const targetDate = isMonday(today) ? today : nextMonday(today);
  return format(targetDate, 'yyyy-MM-dd');
}

export function generateWeekDaysFromStartDate(
  startDateStr: string,
  existingDays: DaySchedule[] = []
): DaySchedule[] {
  const startDate = parseISO(startDateStr);
  const dayIds = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

  return dayIds.map((id, index) => {
    const currentDate = addDays(startDate, index);
    const existingDay = existingDays.find((d) => d.id === id);

    return {
      id,
      date: format(currentDate, 'yyyy-MM-dd'),
      dayName: format(currentDate, 'EEEE', { locale: ro }).toUpperCase(),
      dayNumber: getDate(currentDate),
      monthName: format(currentDate, 'MMMM', { locale: ro }),
      isEnabled: existingDay?.isEnabled ?? true,
      events: existingDay?.events ?? [],
    };
  });
}

export function getEffectiveScheduleRange(
  days: DaySchedule[],
  fallbackStartDate: string
): { startDate: string; endDate: string } {
  const activeDays = days.filter((d) => d.isEnabled);

  if (activeDays.length === 0) {
    return {
      startDate: fallbackStartDate,
      endDate: calculateWeekEndDate(fallbackStartDate),
    };
  }

  return {
    startDate: activeDays[0].date,
    endDate: activeDays[activeDays.length - 1].date,
  };
}

export function formatPeriodHeader(
  startDateStr: string,
  endDateStr: string,
  includeYear: boolean = false
): string {
  try {
    const start = parseISO(startDateStr);
    const end = parseISO(endDateStr);

    const startDay = getDate(start);
    const endDay = getDate(end);
    const startMonth = format(start, 'MMMM', { locale: ro }).toUpperCase();
    const endMonth = format(end, 'MMMM', { locale: ro }).toUpperCase();
    const startYear = getYear(start);
    const endYear = getYear(end);

    const sameDay = startDateStr === endDateStr;
    const sameMonth = isSameMonth(start, end);
    const sameYear = isSameYear(start, end);

    if (sameDay) {
      const yearPart = includeYear ? ` ${startYear}` : '';
      return `${startDay} ${startMonth}${yearPart}`;
    }

    if (sameMonth) {
      const yearPart = includeYear ? ` ${endYear}` : '';
      return `${startDay} - ${endDay} ${endMonth}${yearPart}`;
    }

    if (includeYear) {
      if (sameYear) {
        return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${endYear}`;
      }
      return `${startDay} ${startMonth} ${startYear} - ${endDay} ${endMonth} ${endYear}`;
    }

    return `${startDay} ${startMonth} - ${endDay} ${endMonth}`;
  } catch {
    return '';
  }
}

export function calculateWeekEndDate(startDateStr: string): string {
  try {
    return format(addDays(parseISO(startDateStr), 6), 'yyyy-MM-dd');
  } catch {
    return startDateStr;
  }
}