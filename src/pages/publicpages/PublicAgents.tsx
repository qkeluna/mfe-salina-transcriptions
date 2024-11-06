import AgentsPanel from '@/components/customs/PublicAgents/AgentsPanel';

const PublicAgents = () => {
  return (
    <div className=" w-full">
      {/* <SidePanel /> */}
      <div className="h-screen pb-11 scrollbar overflow-auto w-full">
        <AgentsPanel />
      </div>
    </div>
  );
};

export default PublicAgents;
