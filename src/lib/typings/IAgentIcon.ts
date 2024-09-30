import { agentIconSchema } from '@/schema/agent';
import { z } from 'zod';

export type IAgentIcon = z.infer<typeof agentIconSchema>;
export type IAgentIconsResponsePayload = {
  data: IAgentIcon[];
};
