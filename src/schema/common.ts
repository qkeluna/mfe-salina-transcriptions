/* eslint-disable import/no-extraneous-dependencies */
import { z } from 'zod';

export const ResponseSchema = z.object({
  success: z.boolean(),
  server_response: z.string(),
  message: z.string().optional(),
  data: z.array(z.any()).optional(),
});

export const ResponseMetaPaginationSchema = z.object({
  total: z.number(),
  count: z.number(),
  per_page: z.number(),
  current_page: z.number(),
  total_pages: z.number(),
});

export const ResponseMetaSchema = z.object({
  pagination: ResponseMetaPaginationSchema,
});
