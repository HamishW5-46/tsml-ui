/// <reference types="@testing-library/jest-dom/vitest" />

import { act, cleanup, render } from '@testing-library/react';
import { DateTime, Settings } from 'luxon';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import MeetingCountdown from '../../../src/components/MeetingCountdown';
import { SettingsProvider } from '../../../src/hooks';

import { getMeetingCountdownMessage } from '../../../src/components/MeetingCountdown';
import { en } from '../../../src/i18n';

const meeting = {
  slug: 'test',
  name: 'Test Meeting',
  formatted_address: 'Online',
  isActive: true,
  start: DateTime.fromISO('2026-12-24T20:00:00', {
    zone: 'Australia/Sydney',
  }),
  end: DateTime.fromISO('2026-12-24T21:00:00', {
    zone: 'Australia/Sydney',
  }),
};

describe('<MeetingCountdown />', () => {
  const originalNow = Settings.now;

  beforeEach(() => {
    Settings.now = () => Date.parse('2026-12-24T19:30:00+11:00');

    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    Settings.now = originalNow;
    vi.useRealTimers();
  });

  it('shows the remaining time before a meeting starts', () => {
    const { getByRole } = render(
      <SettingsProvider>
        <MeetingCountdown meeting={meeting} />
      </SettingsProvider>
    );

    expect(getByRole('status')).toHaveTextContent('Starts in 30 minutes');
  });

  it('updates to in progress when the meeting starts', () => {
    const { getByRole } = render(
      <SettingsProvider>
        <MeetingCountdown meeting={meeting} />
      </SettingsProvider>
    );

    Settings.now = () => Date.parse('2026-12-24T20:00:00+11:00');

    act(() => {
      vi.advanceTimersByTime(30_000);
    });

    expect(getByRole('status')).toHaveTextContent('In progress');
  });

  it('disappears after the meeting ends', () => {
    const { container } = render(
      <SettingsProvider>
        <MeetingCountdown meeting={meeting} />
      </SettingsProvider>
    );

    Settings.now = () => Date.parse('2026-12-24T21:00:00+11:00');

    act(() => {
      vi.advanceTimersByTime(30_000);
    });

    expect(container).toBeEmptyDOMElement();
  });

  it('does not render for inactive meetings', () => {
    const { container } = render(
      <SettingsProvider>
        <MeetingCountdown meeting={{ ...meeting, isActive: false }} />
      </SettingsProvider>
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('returns a countdown message for a future meeting', () => {
    const now = DateTime.fromISO('2026-12-24T19:30:00+11:00');

    expect(getMeetingCountdownMessage(meeting, now, en, false)).toBe(
      'Starts in 30 minutes'
    );
  });

  it('does not return a countdown for a meeting in progress when disabled', () => {
    const now = DateTime.fromISO('2026-12-24T20:30:00+11:00');

    expect(getMeetingCountdownMessage(meeting, now, en, false)).toBeUndefined();
  });
});
