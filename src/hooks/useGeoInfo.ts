import { IIPInfoResponse } from '@/lib/typings/IGeolocation';
import axios from 'axios';
import { useState } from 'react';
import { useQuery } from 'react-query';

/**
 * Fetches geolocation information based on the user's IP address.
 *
 * Uses the ipapi.co API to retrieve geolocation data and manages the response state.
 *
 * @returns {IIPInfoResponse | undefined} The geolocation data or undefined if not fetched yet.
 */
export const useGeoInfo = () => {
  const [responseData, setResponseData] = useState<IIPInfoResponse>();
  const [fetched, setFetched] = useState(false);

  useQuery(
    ['geo_info'],
    () =>
      axios.get<IIPInfoResponse>('https://ipapi.co/json/').then((response) => {
        setResponseData(response.data);
        setFetched(true);
      }),
    {
      enabled: !fetched,
      staleTime: Infinity,
      cacheTime: Infinity,
    },
  );

  return responseData;
};
