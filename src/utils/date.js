export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Formats year, 0-based monthIndex, and day into 'YYYY-MM-DD'.
 */
export function toISODate(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

/**
 * Returns local today's date parts and ISO string.
 */
export function getTodayParts() {
  const now = new Date();
  const year = now.getFullYear();
  const monthIndex = now.getMonth();
  const day = now.getDate();
  return {
    year,
    monthIndex,
    day,
    iso: toISODate(year, monthIndex, day),
  };
}

export function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getFirstDayOfWeek(year, monthIndex) {
  return new Date(year, monthIndex, 1).getDay();
}

export function formatMonthYear(year, monthIndex) {
  return `${MONTH_NAMES[monthIndex]} ${year}`;
}

export function formatShortMonthYear(year, monthIndex) {
  return `${SHORT_MONTH_NAMES[monthIndex]} ${year}`;
}

export function formatReadableDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = WEEKDAYS[date.getDay()];
  return `${weekday}, ${SHORT_MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

/**
 * Builds a complete 7-column calendar grid (35 or 42 cells) including leading
 * and trailing padding days from adjacent months.
 */
export function getMonthGrid(year, monthIndex) {
  const today = getTodayParts();
  const daysInMonth = getDaysInMonth(year, monthIndex);
  const firstDow = getFirstDayOfWeek(year, monthIndex);

  const prevMonthIndex = monthIndex === 0 ? 11 : monthIndex - 1;
  const prevYear = monthIndex === 0 ? year - 1 : year;
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonthIndex);

  const nextMonthIndex = monthIndex === 11 ? 0 : monthIndex + 1;
  const nextYear = monthIndex === 11 ? year + 1 : year;

  const totalCells = firstDow + daysInMonth > 35 ? 42 : 35;
  const cells = [];

  for (let i = 0; i < totalCells; i++) {
    let cellYear = year;
    let cellMonth = monthIndex;
    let cellDay;
    let isCurrentMonth = true;

    if (i < firstDow) {
      cellDay = daysInPrevMonth - (firstDow - 1 - i);
      cellYear = prevYear;
      cellMonth = prevMonthIndex;
      isCurrentMonth = false;
    } else if (i >= firstDow + daysInMonth) {
      cellDay = i - (firstDow + daysInMonth) + 1;
      cellYear = nextYear;
      cellMonth = nextMonthIndex;
      isCurrentMonth = false;
    } else {
      cellDay = i - firstDow + 1;
    }

    const iso = toISODate(cellYear, cellMonth, cellDay);
    const isToday = iso === today.iso;
    const isFuture = iso > today.iso;

    cells.push({
      year: cellYear,
      monthIndex: cellMonth,
      day: cellDay,
      iso,
      dow: i % 7,
      isCurrentMonth,
      isToday,
      isFuture,
    });
  }

  return cells;
}

/**
 * Shifts a (year, monthIndex) pair by delta months (+1 or -1).
 */
export function shiftMonth(year, monthIndex, delta) {
  const d = new Date(year, monthIndex + delta, 1);
  return {
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
  };
}
