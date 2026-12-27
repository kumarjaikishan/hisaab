import { getDaysInMonth, getTodayParts, toISODate, WEEKDAYS } from './date.js';

/**
 * Computes a detailed monthly and streak report for a given calendar and month.
 */
export function computeMonthlyReport(calendar, year, monthIndex) {
  const entries = calendar?.entries || {};
  const today = getTodayParts();
  const totalDays = getDaysInMonth(year, monthIndex);

  const isCurrentMonth = year === today.year && monthIndex === today.monthIndex;
  const isPastMonth =
    year < today.year || (year === today.year && monthIndex < today.monthIndex);

  const elapsedDays = isCurrentMonth ? today.day : isPastMonth ? totalDays : 0;

  let yesCount = 0;
  let noCount = 0;
  let unmarkedElapsed = 0;
  let monthLongestStreak = 0;
  let runningMonthStreak = 0;

  const weekdayBreakdown = WEEKDAYS.map((label) => ({
    label,
    yes: 0,
    no: 0,
    total: 0,
  }));

  const weeklyMap = new Map();

  for (let day = 1; day <= totalDays; day++) {
    const iso = toISODate(year, monthIndex, day);
    const status = entries[iso] || null;
    const dateObj = new Date(year, monthIndex, day);
    const dow = dateObj.getDay();
    const weekNum = Math.ceil((day + new Date(year, monthIndex, 1).getDay()) / 7);

    if (!weeklyMap.has(weekNum)) {
      weeklyMap.set(weekNum, { week: weekNum, yes: 0, no: 0, unmarked: 0, total: 0 });
    }
    const weekRow = weeklyMap.get(weekNum);
    weekRow.total += 1;

    if (status === 'yes') {
      yesCount += 1;
      runningMonthStreak += 1;
      if (runningMonthStreak > monthLongestStreak) {
        monthLongestStreak = runningMonthStreak;
      }
      weekdayBreakdown[dow].yes += 1;
      weekdayBreakdown[dow].total += 1;
      weekRow.yes += 1;
    } else if (status === 'no') {
      noCount += 1;
      runningMonthStreak = 0;
      weekdayBreakdown[dow].no += 1;
      weekdayBreakdown[dow].total += 1;
      weekRow.no += 1;
    } else {
      runningMonthStreak = 0;
      weekRow.unmarked += 1;
      if (day <= elapsedDays) {
        unmarkedElapsed += 1;
      }
    }
  }

  const markedCount = yesCount + noCount;
  const remainingDays = Math.max(0, totalDays - elapsedDays);

  const rateOfMarked = markedCount > 0 ? Math.round((yesCount / markedCount) * 100) : 0;
  const rateOfElapsed = elapsedDays > 0 ? Math.round((yesCount / elapsedDays) * 100) : 0;
  const rateOfMonth = totalDays > 0 ? Math.round((yesCount / totalDays) * 100) : 0;

  const currentStreak = computeCurrentStreak(entries, today.iso);

  // All-time totals
  let allTimeYes = 0;
  let allTimeNo = 0;
  for (const val of Object.values(entries)) {
    if (val === 'yes') allTimeYes += 1;
    else if (val === 'no') allTimeNo += 1;
  }

  return {
    totalDays,
    elapsedDays,
    remainingDays,
    yesCount,
    noCount,
    markedCount,
    unmarkedElapsed,
    rateOfMarked,
    rateOfElapsed,
    rateOfMonth,
    currentStreak,
    monthLongestStreak,
    weekdayBreakdown,
    weeklySummary: Array.from(weeklyMap.values()),
    allTimeYes,
    allTimeNo,
    todayStatus: entries[today.iso] || null,
    isCurrentMonth,
  };
}

/**
 * Counts consecutive 'yes' days ending at today (or yesterday if today is not yet marked).
 */
function computeCurrentStreak(entries, todayIso) {
  const [y, m, d] = todayIso.split('-').map(Number);
  let cursor = new Date(y, m - 1, d);

  // If today is unmarked, allow streak to continue from yesterday
  if (!entries[todayIso]) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  // Cap at 3650 iterations (~10 years) for safety
  for (let i = 0; i < 3650; i++) {
    const iso = toISODate(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
    if (entries[iso] === 'yes') {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Generates a spreadsheet-ready CSV for one calendar and month (useful for billing/attendance).
 */
export function buildMonthlyCsv(calendar, year, monthIndex) {
  const report = computeMonthlyReport(calendar, year, monthIndex);
  const entries = calendar?.entries || {};
  const yesLabel = calendar?.yesLabel || 'Yes';
  const noLabel = calendar?.noLabel || 'No';

  const csvCell = (val) => {
    const str = String(val ?? '');
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const rows = [['Date', 'Day', 'Status', 'Task']];
  for (let day = 1; day <= report.totalDays; day++) {
    const iso = toISODate(year, monthIndex, day);
    const dayName = WEEKDAYS[new Date(year, monthIndex, day).getDay()];
    const raw = entries[iso] || '';
    const statusLabel = raw === 'yes' ? yesLabel : raw === 'no' ? noLabel : 'Unmarked';
    rows.push([iso, dayName, statusLabel, calendar?.name || '']);
  }

  rows.push([]);
  rows.push(['Summary', 'Count', 'Notes', '']);
  rows.push([`${yesLabel} Days`, report.yesCount, `${report.rateOfMarked}% of marked`, '']);
  rows.push([`${noLabel} Days`, report.noCount, `${report.totalDays} days in month`, '']);
  rows.push(['Unmarked Elapsed', report.unmarkedElapsed, `${report.elapsedDays} days elapsed`, '']);

  return rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}
