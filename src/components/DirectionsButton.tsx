import { useEffect, useId, useRef, useState } from 'react';

import { formatDirectionsUrl, iOS } from '../helpers';
import type { DirectionsDestination, DirectionsProvider } from '../helpers';
import { useSettings } from '../hooks';
import {
  buttonDirectionsCss,
  calendarDropdownCss,
  calendarMenuCss,
} from '../styles';

import Button from './Button';
import Icon from './Icon';

const providers: Array<{
  provider: DirectionsProvider;
  label: string;
}> = [
  { provider: 'apple', label: 'Apple Maps' },
  { provider: 'google', label: 'Google Maps' },
  { provider: 'waze', label: 'Waze' },
];

export default function DirectionsButton({
  meeting,
}: {
  meeting: DirectionsDestination;
}) {
  const { settings, strings } = useSettings();
  const [open, setOpen] = useState(false);

  const menuRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const useLocationName = settings.use_location_name_and_address_for_directions;

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  if (!iOS()) {
    return (
      <Button
        href={formatDirectionsUrl(meeting, useLocationName, 'google')}
        icon="geo"
        text={strings.get_directions}
        type="in-person"
      />
    );
  }

  return (
    <section css={calendarMenuCss} ref={menuRef}>
      <button
        ref={buttonRef}
        type="button"
        css={buttonDirectionsCss}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(previous => !previous)}
      >
        <Icon icon="geo" />
        {strings.get_directions}
      </button>

      {open && (
        <div
          id={menuId}
          css={[
            calendarDropdownCss,
            {
              position: 'static',
              marginTop: '0.5rem',
            },
          ]}
          data-open={open}
        >
          {providers.map(({ provider, label }) => (
            <a
              key={provider}
              href={formatDirectionsUrl(meeting, useLocationName, provider)}
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
            >
              {label}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
