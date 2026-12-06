import { api } from '@/infrastructure/api/client';
import type { Station } from '@/domain/entities/station';

export interface StationSearchParams {
  latitude?: number;
  longitude?: number;
  distance?: number;
  distanceunit?: 'KM' | 'Miles';
  countrycode?: string;
  maxresults?: number;
  connectiontypeid?: number;
  levelid?: number;
  operatorid?: number;
  statustypeid?: number;
  usagetypeid?: number;
}

export async function getStations(
  params: StationSearchParams = {}
): Promise<Station[]> {
  const response = await api.get<Station[]>('/poi/', {
    params: {
      output: 'json',
      verbose: false,
      maxresults: 50,
      ...params,
    },
  });

  return response.data;
}
