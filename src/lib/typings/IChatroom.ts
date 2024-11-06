import { chatroomSchema } from '@/schema/bebot';
import { z } from 'zod';

export type IChatroom = z.infer<typeof chatroomSchema>;
