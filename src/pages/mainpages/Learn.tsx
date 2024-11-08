/* eslint-disable no-underscore-dangle */

import IconSection from '@/components/customs/Learn/IconSection';
import TranscriptSection from '@/components/customs/Learn/TranscriptSection';
import ChatSection from '@/components/customs/Learn/ChatSection';

import { useEffect, useMemo } from 'react';

import { useSearchParams, useNavigate, Outlet } from 'react-router-dom';
import { useLearnLayout } from '@/zustand/stores/learnStore';
import LearnContainer from '@/components/customs/Learn/LearnContainer';
import AgentSidebar from '@/components/customs/Sidebar/AgentSidebar';

const Learn = () => {
  const navigate = useNavigate();
  const { layout } = useLearnLayout();
  const [searchParams] = useSearchParams();
  const processId = searchParams.get('processId');
  const fileId = searchParams.get('fileId');

  const layoutStyle = useMemo(() => {
    if (layout.activeLayout === 'oneThird') {
      if (!layout.chat.open && !layout.transcriptSummary.open) {
        return 'grid-cols-[1fr]';
      }

      if (!layout.chat.open || !layout.transcriptSummary.open) {
        return 'grid-cols-[1fr_1fr]';
      }
    }

    if (
      layout.activeLayout === 'half' ||
      layout.activeLayout === 'threeForth'
    ) {
      if (!layout.chat.open && !layout.transcriptSummary.open) {
        return 'grid-cols-[1fr]';
      }
    }

    return layout.mainContainer;
  }, [layout]);

  useEffect(() => {
    if (!processId || !fileId) {
      navigate('/');
    }
  }, [processId, fileId]);

  return (
    <div className="h-[calc(100vh-140px)] bg-green-500/0 w-full flex gap-2">
      <div
        className={`grid ${layoutStyle} w-full  bg-red-500/0 h-full rounded-lg gap-4 mt-5 transition-all ease-in-out duration-250`}
      >
        {layout.learn.open && (
          <div className="h-[99%]">
            <LearnContainer children={<Outlet />} />
          </div>
        )}

        {layout.transcriptSummary.open && (
          <div className="h-[99%]">
            <TranscriptSection />
          </div>
        )}

        {layout.chat.open && (
          <div className="h-[99%]">
            <ChatSection />
          </div>
        )}
      </div>
      <AgentSidebar
        width="300px"
        parentClassname="border mt-4"
        // asideClassname="h-[calc(100vh-9rem)]"
      />
      <IconSection parentClassName="w-[35px] mt-3" />
    </div>
  );
};

export default Learn;
