export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatShortSlot(iso: string): { dayLabel: string; timeLabel: string } {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { dayLabel: '—', timeLabel: iso };
  }
  const dayLabel = date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
  const timeLabel = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return { dayLabel, timeLabel };
}

export function formatRelativeCountdown(startIso: string, nowMs: number): {
  label: string;
  isPast: boolean;
  isUnderTwoHours: boolean;
} {
  const startMs = new Date(startIso).getTime();
  const diffMs = startMs - nowMs;
  const twoHoursMs = 2 * 3_600_000;

  if (diffMs <= 0) {
    const absMins = Math.floor(Math.abs(diffMs) / 60_000);
    if (absMins < 60) {
      return {
        label: `Started ${absMins}m ago`,
        isPast: true,
        isUnderTwoHours: true,
      };
    }
    const hrs = Math.floor(absMins / 60);
    const remMins = absMins % 60;
    return {
      label: `Started ${hrs}h ${remMins}m ago`,
      isPast: true,
      isUnderTwoHours: true,
    };
  }

  const totalMins = Math.ceil(diffMs / 60_000);
  if (totalMins < 60) {
    return {
      label: `Starts in ${totalMins}m`,
      isPast: false,
      isUnderTwoHours: diffMs < twoHoursMs,
    };
  }

  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs < 24) {
    return {
      label: `Starts in ${hrs}h ${mins}m`,
      isPast: false,
      isUnderTwoHours: diffMs < twoHoursMs,
    };
  }

  const days = Math.floor(hrs / 24);
  const remHrs = hrs % 24;
  return {
    label: `Starts in ${days}d ${remHrs}h`,
    isPast: false,
    isUnderTwoHours: false,
  };
}

export function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  return `${y}-${m}-${d}T${hh}:${mm}`;
}
