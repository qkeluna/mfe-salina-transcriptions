import { create } from 'zustand';
import { agentResponseInitalValue } from '@/lib/constants';
import { AgentResponseType, AgentsProps } from '@/lib/typings/IAgentLearn';
import { learnAgentsInitialValues } from '@/lib/static/defaultValues';
import { createStoreWithSelectors } from './createStoreWithSelectors';

type LearnAgentStoreProps = {
  agentResponse: AgentResponseType;
  setAgentResponse: (agentResponse: Partial<AgentResponseType>) => void;

  agentInfo: AgentsProps;
  setAgentInfo: (agentInfo: AgentsProps) => void;

  allAgents: AgentsProps[];
  setAllAgents: (agents: AgentsProps[]) => void;
};

export const learnAgentStore = create<LearnAgentStoreProps>((set) => ({
  agentResponse: agentResponseInitalValue,
  setAgentResponse: (response) =>
    set((state) => ({
      ...state,
      agentResponse: { ...state.agentResponse, ...response },
    })),

  agentInfo: learnAgentsInitialValues,
  setAgentInfo: (response) => set(() => ({ agentInfo: response })),

  allAgents: [],
  setAllAgents: (response) => set(() => ({ allAgents: response })),
}));

export const useLearnAgentStore = createStoreWithSelectors(learnAgentStore);
