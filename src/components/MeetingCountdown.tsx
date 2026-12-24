import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { formatString as i18n } from '../helpers';
import { useSettings } from '../hooks';
import { meetingCountdownCss } from '../styles';
import type { Meeting, Translation } from '../types';

export function formatCountdownDuration(totalMinutes: number, compact = false) {
  if (compact) {
    const days = Math.floor(totalMinutes / 1_440);
    const hours = Math.floor((totalMinutes % 1_440) / 60);
    const minutes = totalMinutes % 60;

    if (days > 0) {
      return `${days}d${hours ? ` ${hours}h` : ''}`;
    }

    if (hours > 0) {
      return `${hours}h${minutes ? ` ${minutes}m` : ''}`;
    }

    return `${minutes}m`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  }

  if (minutes === 0) {
    return `${hours} hour${hours === 1 ? '' : 's'}`;
  }

  return `${hours} hour${hours === 1 ? '' : 's'} ${minutes} minute${
    minutes === 1 ? '' : 's'
  }`;
}

export function getMeetingCountdownMessage(
  meeting: Meeting,
  now: DateTime,
  strings: Translation,
  includeInProgress = true,
  compact = false
): string | undefined {
  if (!meeting.isActive || !meeting.start) {
    return undefined;
  }

  const nowMillis = now.toMillis();
  const startMillis = meeting.start.toMillis();
  const endMillis = meeting.end?.toMillis();

  if (endMillis !== undefined && nowMillis >= endMillis) {
    return undefined;
  }

  if (nowMillis < startMillis) {
    const minutes = Math.max(1, Math.ceil((startMillis - nowMillis) / 60_000));

    return i18n(strings.countdown_starting_in ?? 'Starts in %duration%', {
      duration: formatCountdownDuration(minutes, compact),
    });
  }

  if (!includeInProgress) {
    return undefined;
  }

  return strings.countdown_in_progress ?? 'In progress';
}

export default function MeetingCountdown({ meeting }: { meeting: Meeting }) {
  const { strings } = useSettings();

  // Deliberately initialise this as undefined. Calling DateTime.now()
  // during render would violate React's render-purity rule.
  const [now, setNow] = useState<DateTime>();

  useEffect(() => {
    const update = () => {
      setNow(DateTime.now());
    };

    update();

    const interval = window.setInterval(update, 30_000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const message = now
    ? getMeetingCountdownMessage(meeting, now, strings)
    : undefined;

  if (!message) {
    return null;
  }

  return (
    <aside
      className="tsml-meeting-countdown"
      css={meetingCountdownCss}
      aria-live="polite"
      role="status"
    >
      <p>{message}</p>
    </aside>
  );
}
