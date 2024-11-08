import MainpageLayout from '@/layouts/MainpageLayout';
// import { ChatDashboard } from '@/pages/mainpages';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';
import Chapter from '@/pages/mainpages/Chapter';
import ShareVideo from '@/pages/publicpages/ShareVideo';
import MakeWithAiDashboard from '@/components/customs/MakeWithAi/MakeWithAiDashboard';
import CloseCaption from '@/pages/mainpages/CloseCaption';
import SentenceContainer from '@/pages/mainpages/SentenceContainer';
import Transcript from '@/pages/mainpages/Transcript';
import TranscriptionParent from '@/components/customs/Transcription/TranscriptionParent';
import UnderConstruction from '@/components/customs/UnderConstruction/UnderConstruction';
import VideoCloseCaption from '@/pages/mainpages/VideoCloseCaption';
import VideoTranscript from '@/pages/mainpages/VideoTranscript';
import VideoTranscriptionPage from '@/pages/mainpages/VideoTranscription';

const PrivateRoutes = () => {
  return (
    <MainpageLayout>
      <Routes>
        <Route path="/" element={<Navigate to={MAIN_ROUTES.HOME} />} />

        {/* Transcription Routes */}
        <Route
          path={MAIN_ROUTES.TRANSCRIPTION}
          element={<TranscriptionParent />}
        >
          <Route
            path={`${MAIN_ROUTES.TRANSCRIPTION}/transcript`}
            element={<Transcript />}
          />
          <Route path={MAIN_ROUTES.CLOSEDCAPTION} element={<CloseCaption />} />

          <Route
            path={MAIN_ROUTES.MAKE_WITH_AI}
            element={<MakeWithAiDashboard />}
          />
          <Route path={MAIN_ROUTES.SENTENCE} element={<SentenceContainer />} />
          <Route path={MAIN_ROUTES.CHAPTER} element={<Chapter />} />
        </Route>

        {/* Video Transcription Routes - From Transcoder */}
        <Route
          path={MAIN_ROUTES.VIDEO_UPLOAD}
          element={<VideoTranscriptionPage />}
        >
          <Route
            path={MAIN_ROUTES.VIDEO_TRANSCRIPTION}
            element={<VideoTranscript />}
          />

          <Route
            path={MAIN_ROUTES.VIDEO_CLOSEDCAPTION}
            element={<VideoCloseCaption />}
          />
          <Route
            path={MAIN_ROUTES.MAKE_WITH_AI}
            element={<MakeWithAiDashboard />}
          />
          <Route path={MAIN_ROUTES.SENTENCE} element={<SentenceContainer />} />
          <Route path={MAIN_ROUTES.CHAPTER} element={<Chapter />} />
        </Route>

        {/* <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatDashboard />} /> */}

        <Route path={PUBLIC_ROUTES.VIDEO_SHARE} element={<ShareVideo />} />

        <Route path={MAIN_ROUTES.CREDITS} element={<UnderConstruction />} />
        <Route
          path={MAIN_ROUTES.RELEASE_NOTES}
          element={<UnderConstruction />}
        />

        <Route path="/*" element={<Navigate to={MAIN_ROUTES.HOME} />} />
      </Routes>
    </MainpageLayout>
  );
};

export default PrivateRoutes;
