/* eslint-disable no-underscore-dangle */
import { agentServices } from '@/dataServices/buboy/agentServices';
import { NAV_LINKS_OUTLET } from '@/lib/static/Learn/navLinkOutlet';
import { useLearnAgentStore } from '@/zustand/stores/agentsLearnStore';
import { NavLink, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useChapterStore } from '@/zustand/stores/chapterStore';

const AgentsLearnList = () => {
  const { getAgents } = agentServices();

  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const fileId = searchParams.get('fileId');
  const roomId = searchParams.get('roomId');
  const type = searchParams.get('type');

  const { agentResponse, setAllAgents } = useLearnAgentStore([
    'agentResponse',
    'setAllAgents',
  ]);
  const { chapter } = useChapterStore(['chapter']);

  const { data: learnAgents, isLoading: loadingAgents } = getAgents({
    platform: 'salina',
    is_used_in: 'learn_module',
  });

  const usedAgents = learnAgents?.data?.filter(
    (agent) =>
      agent.agent_name !== 'Summary' && agent.agent_name !== 'Chapters',
  );

  useEffect(() => {
    if (loadingAgents) return;
    setAllAgents(usedAgents as []);
  }, [learnAgents]);

  if (loadingAgents) {
    return <div className="invisible">loading</div>;
  }

  const defaultNavigationStyle =
    'w-full block whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 dark:focus-visible:ring-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50 h-9 px-4 py-2 text-left';

  return (
    <div>
      {NAV_LINKS_OUTLET.map((link) => (
        <NavLink
          key={`learn-nav-outlet-${link.label}`}
          className={({ isActive }) => {
            let active = isActive ? 'bg-slate-100 pointer-events-none' : '';

            if (
              agentResponse.isTyping ||
              !agentResponse.chatJoinedTextResponse ||
              chapter.isTyping
            ) {
              active += 'pointer-events-none opacity-70';
            }

            return `${active} ${defaultNavigationStyle}`; // style for active route
          }}
          to={`${link.path}?processId=${processId}&roomId=${roomId}&fileId=${fileId}&type=${type}`}
        >
          {link.label}
        </NavLink>
      ))}

      {usedAgents?.map((agent) => {
        return (
          <NavLink
            key={`learn-nav-outlet-${agent._id}`}
            className={({ isActive }) => {
              let active = isActive ? 'bg-slate-100 pointer-events-none' : '';

              if (
                agentResponse.isTyping ||
                !agentResponse.chatJoinedTextResponse ||
                chapter.isTyping
              ) {
                active += 'pointer-events-none opacity-70';
              }

              return `${active} ${defaultNavigationStyle} `; // style for active route
            }}
            to={`/video/learn/${agent.agent_name}?processId=${processId}&roomId=${roomId}&fileId=${fileId}&type=${type}`}
          >
            {agent.agent_name}
          </NavLink>
        );
      })}
    </div>
  );
};

export default AgentsLearnList;
