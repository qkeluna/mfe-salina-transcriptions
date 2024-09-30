import {
  suggestReplyRequestSchema,
  suggestReplyResponseSchema,
} from '@/schema/bebot';
import { z } from 'zod';

export type ISuggestedRepliesRequestPayload = z.infer<
  typeof suggestReplyRequestSchema
>;

export type ISuggestedRepliesResponsePayload = z.infer<
  typeof suggestReplyResponseSchema
>;
