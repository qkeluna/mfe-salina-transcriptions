/* eslint-disable import/no-extraneous-dependencies */
import { ResponseSchema } from '@/schema/common';
import { UseQueryOptions } from 'react-query';
import { z } from 'zod';

export type IResponse = z.infer<typeof ResponseSchema>;
export type IUseQueryOptions<T> = Omit<
  UseQueryOptions<T>,
  | 'refetchInterval'
  | 'refetchOnWindowFocus'
  | 'refetchOnReconnect'
  | 'refetchOnMount'
  | 'useErrorBoundary'
  | 'onFetch'
  | 'context'
  | 'behavior'
>;
