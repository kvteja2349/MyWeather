export function formatTimeInTimezone(
  isoString: string | Date,
  timezone: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof isoString === 'string' ? new Date(isoString) : isoString;
  const defaultOptions: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
    ...options,
  };

  try {
    return new Intl.DateTimeFormat('en-US', defaultOptions).format(date);
  } catch (e) {
    // Fallback if timezone is invalid
    return new Intl.DateTimeFormat('en-US', { ...defaultOptions, timeZone: undefined }).format(date);
  }
}

export function formatDateInTimezone(
  isoString: string | Date,
  timezone: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof isoString === 'string' ? new Date(isoString) : isoString;
  const defaultOptions: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: timezone,
    ...options,
  };

  try {
    return new Intl.DateTimeFormat('en-US', defaultOptions).format(date);
  } catch (e) {
    return new Intl.DateTimeFormat('en-US', { ...defaultOptions, timeZone: undefined }).format(date);
  }
}

export function getGreeting(isoTime?: string, timezone?: string): string {
  let hour = new Date().getHours();
  if (isoTime && timezone) {
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        hour12: false,
        timeZone: timezone,
      }).format(new Date(isoTime));
      hour = parseInt(formatted, 10);
    } catch {
      // keep local hour
    }
  }

  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 22) return 'Good Evening';
  return 'Good Night';
}

export function getTimeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  if (seconds < 30) return 'Just now';
  if (seconds < 60) return `${seconds}s ago`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  return `${hours} hr ago`;
}

export function calculateSunProgress(
  currentTimeIso: string,
  sunriseIso: string,
  sunsetIso: string
): { percent: number; isNight: boolean } {
  const current = new Date(currentTimeIso).getTime();
  const sunrise = new Date(sunriseIso).getTime();
  const sunset = new Date(sunsetIso).getTime();

  if (current < sunrise || current > sunset) {
    return { percent: 0, isNight: true };
  }

  const totalDaylight = sunset - sunrise;
  const elapsed = current - sunrise;
  const percent = Math.min(Math.max((elapsed / totalDaylight) * 100, 0), 100);

  return { percent, isNight: false };
}
