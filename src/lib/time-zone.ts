type DateParts = {
  year: number;
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  second?: number;
};

function getParts(date: Date, timeZone: string, includeTime = false): DateParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" as const } : {}),
  });
  const values = Object.fromEntries(
    formatter.formatToParts(date).map(({ type, value }) => [type, Number(value)]),
  );
  return {
    year: values.year,
    month: values.month,
    day: values.day,
    ...(includeTime ? { hour: values.hour, minute: values.minute, second: values.second } : {}),
  };
}

function zonedMidnight(parts: DateParts, timeZone: string): Date {
  const targetUtc = Date.UTC(parts.year, parts.month - 1, parts.day);
  let guess = targetUtc;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const local = getParts(new Date(guess), timeZone, true);
    const localAsUtc = Date.UTC(
      local.year,
      local.month - 1,
      local.day,
      local.hour,
      local.minute,
      local.second,
    );
    const nextGuess = targetUtc - (localAsUtc - guess);
    if (nextGuess === guess) break;
    guess = nextGuess;
  }

  return new Date(guess);
}

export function getTimeZoneDayRange(now: Date, timeZone: string): { start: Date; end: Date } {
  const today = getParts(now, timeZone);
  const nextDay = new Date(Date.UTC(today.year, today.month - 1, today.day + 1));
  const nextParts = {
    year: nextDay.getUTCFullYear(),
    month: nextDay.getUTCMonth() + 1,
    day: nextDay.getUTCDate(),
  };

  return {
    start: zonedMidnight(today, timeZone),
    end: zonedMidnight(nextParts, timeZone),
  };
}

export function getTimeZoneWeekRange(now: Date, timeZone: string): { start: Date; end: Date } {
  const today = getParts(now, timeZone);
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short" }).format(now);
  const weekdayIndex = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  const daysSinceMonday = (weekdayIndex + 6) % 7;
  const monday = new Date(Date.UTC(today.year, today.month - 1, today.day - daysSinceMonday));
  const weekStart = {
    year: monday.getUTCFullYear(),
    month: monday.getUTCMonth() + 1,
    day: monday.getUTCDate(),
  };

  return {
    start: zonedMidnight(weekStart, timeZone),
    end: getTimeZoneDayRange(now, timeZone).end,
  };
}
