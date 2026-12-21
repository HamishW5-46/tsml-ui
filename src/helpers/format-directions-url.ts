import { iOS } from './user-agent';

import type { Meeting } from '../types';

export type DirectionsProvider = 'apple' | 'google' | 'waze';

export function formatDirectionsUrl(
  { formatted_address, latitude, longitude, location }: DirectionsDestination,
  useLocationName?: boolean,
  provider: DirectionsProvider = iOS() ? 'apple' : 'google'
) {
  const namedDestination = useLocationName
    ? [location, formatted_address].filter(Boolean).join(', ')
    : undefined;

  const hasCoordinates = latitude !== undefined && longitude !== undefined;

  const coordinates = hasCoordinates ? [latitude, longitude].join() : undefined;

  const destination = namedDestination || coordinates || formatted_address;

  switch (provider) {
    case 'apple': {
      const params = new URLSearchParams({
        daddr: destination,
      });

      if (!namedDestination && hasCoordinates && formatted_address) {
        params.set('q', formatted_address);
      }

      return `https://maps.apple.com/?${params}`;
    }

    case 'waze': {
      const params = new URLSearchParams({
        navigate: 'yes',
      });

      if (!namedDestination && coordinates) {
        params.set('ll', coordinates);
      } else {
        params.set('q', destination);
      }

      return `https://waze.com/ul?${params}`;
    }

    case 'google':
      return `https://www.google.com/maps/dir/?${new URLSearchParams({
        api: '1',
        destination,
      })}`;
  }
}

export type DirectionsDestination = Pick<
  Meeting,
  'formatted_address' | 'latitude' | 'longitude' | 'location'
>;
