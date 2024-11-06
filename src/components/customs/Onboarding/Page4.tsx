/* eslint-disable no-underscore-dangle */
/* eslint-disable import/no-cycle */
/* eslint-disable react/no-array-index-key */
import { ONBOARDING } from '@/lib/lang/onboardingLang';

import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import { Rocket, Like, AvatarPlaceholder } from '@/assets/icons';

import { cn } from '@/lib/utils';
import Heading from '../Typography/Heading';
import AgentCardSkeleton from '../Skeletons/AgentCardSkeleton';

const Page4 = () => {
  const { getAgents } = userAgentService();

  const { onBoardingValues, setOnboardingValues } = useOnboardingStore();

  const { data: AgentsData, isLoading: isLoadingAgents } = getAgents({
    initialPayload: {
      limit: 10,
      is_public: true,
      agent_sort: 'top_all_time',
      agent_tags:
        onBoardingValues.interests && onBoardingValues.interests.length !== 0
          ? onBoardingValues.interests
          : undefined,
    },
  });

  const handleSelectAgents = (id: string) => {
    const selectedAgents = onBoardingValues.agents;

    if (!selectedAgents?.includes(id)) {
      setOnboardingValues({ agents: [...selectedAgents!, id] });
      return;
    }

    setOnboardingValues({
      agents: selectedAgents?.filter((agent) => agent !== id),
    });
  };

  return (
    <div>
      <Heading className="font-bold" level={3}>
        {ONBOARDING.FourthPage.Heading}
      </Heading>
      <p className="mt-3">{ONBOARDING.FourthPage.SubHeading}</p>

      <div className="grid gap-3 mt-10">
        <p className="font-semibold">{ONBOARDING.FourthPage.BodyText}</p>

        <div
          className={cn(
            'grid gap-2 pr-3 overflow-x-hidden max-h-[20rem] scrollbar',
            AgentsData?.pages[0].data.length === 0 && 'h-[20rem]',
          )}
        >
          {isLoadingAgents && (
            <>
              <AgentCardSkeleton />
              <AgentCardSkeleton />
              <AgentCardSkeleton />
            </>
          )}

          {AgentsData?.pages[0].data.length === 0 && (
            <div className="bg-red-500/0 grid place-content-center">
              No Agent Available
            </div>
          )}

          {AgentsData?.pages[0].data.map((option) => {
            return (
              <label
                title={option.agent_description}
                key={`onboading-agents${option._id}`}
                htmlFor={option._id}
                className="flex gap-2 w-full bg-red-500/0 py-3 px-3 border-2 rounded-md cursor-pointer h-max"
              >
                <div className="w-[3.5rem] mr-2">
                  {option.avatar ? (
                    <img
                      className="rounded-full aspect-square w-full"
                      src={option.avatar || ''}
                      alt=""
                    />
                  ) : (
                    <AvatarPlaceholder className="w-[3.5rem]" />
                  )}
                </div>
                <div className="flex-1 w-[10rem]">
                  <p className="font-semibold w-[10rem] truncate">
                    {option.agent_name}
                  </p>
                  <p className="bg-red-500/0 line-clamp-3">
                    {option.agent_description}
                  </p>

                  <div className="flex gap-5 mt-2 text-[.8rem]">
                    <div className="flex items-center gap-1">
                      <p className="w-[1.4rem]">
                        <Rocket className="w-full" />
                      </p>
                      <p>{option.agent_share_count}</p>
                    </div>

                    <div className="flex gap-1 items-center bg-red-500/0 ">
                      <p className="w-[1.4rem]">
                        <Like className="w-full" />
                      </p>
                      <p>{option.agent_likes_count}</p>
                    </div>
                  </div>
                </div>
                <div className="self-center">
                  {/* {onBoardingValues?.agents?.includes(option._id) ? (
                    <CheckCircle className="w-[1.9rem]" checkColor="black" />
                  ) : (
                    <AddWithCircle className="w-[2rem]" />
                  )} */}
                </div>
                <input
                  className="hidden"
                  type="checkbox"
                  name=""
                  id={option._id}
                  onChange={() => handleSelectAgents(option._id)}
                />
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Page4;
