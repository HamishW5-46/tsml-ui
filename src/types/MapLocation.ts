import type { Meeting } from './Meeting';

export type MapLocation = {
  formatted_address: string;
  key: string;
  latitude: number;
  longitude: number;
  meetings: Meeting[];
  name?: string;
};
