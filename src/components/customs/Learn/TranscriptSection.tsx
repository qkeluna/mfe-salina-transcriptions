import { learnLang } from '@/lib/lang/learnLang';
import { useLearnLayout } from '@/zustand/stores/learnStore';
import { useVideo } from '@/hooks/useVideo';
import { useEffect } from 'react';
import Transcript from '@/pages/mainpages/VideoTranscript';
import HeaderLayout from './HeaderLayout';

const TranscriptSection = () => {
  const { layout, setLayout } = useLearnLayout();
  const { getTranscript } = useVideo();

  const closeSection = () => {
    const updateLayout: any = {
      ...layout,
      transcriptSummary: {
        ...layout.transcriptSummary,
        open: false,
      },
    };

    setLayout(updateLayout);
  };

  useEffect(() => {
    getTranscript(60);
  }, []);

  return (
    <div
      draggable
      className={`bg-white h-full w-full shadow rounded-md ${
        !layout.transcriptSummary.open && 'hidden'
      }`}
    >
      <HeaderLayout
        isFor="transcriptSummary"
        isClosable
        headerClassName="h-[60px]"
        onClose={closeSection}
      >
        {learnLang.headerTitle.transcript_summary}
      </HeaderLayout>

      <div
        className={`bg-red-400/0 scrollbar  overflow-auto ${
          !layout?.chat.open || layout.activeLayout === 'oneThird'
            ? 'h-[calc(100vh-12.5rem)]'
            : 'h-[calc(100vh-29.5rem)]'
        }`}
      >
        <Transcript className="!h-full" />
      </div>
    </div>
  );
};

export default TranscriptSection;
