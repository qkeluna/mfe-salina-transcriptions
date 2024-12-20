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

export const ResponseMetaPaginationSpeakerSchema = z.object({
  segment_count: z.number(),
  total_segment_number: z.number(),
  timestamp_min_range: z.number(),
  current_timestamp_start: z.string(),
  current_timestamp_end: z.string(),
  page: z.number(),
  total_number_of_page: z.number(),
});

export const MetaSchemaResponse = z.object({
  total_number_of_files: z.number(),
  page: z.number(),
  count_per_page: z.number(),
  total_pages: z.number(),
});

export const ResponseMetaSchema = z.object({
  pagination: ResponseMetaPaginationSchema,
});
