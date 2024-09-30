import MainpageLayout from "@/layouts/MainpageLayout";
import VideoTranscription from "@/pages/VideoTranscription";
import { Route, Routes } from "react-router-dom";

// import FolderView from '@/components/customs/MyFiles/FolderView';
// import ChatEmbed from '@/components/customs/ChatAgent/ChatEmbed';
// import ChatCustomizationForInstructBot from '@/components/customs/Iframe/ChatCustomizationForInstructBot';
// import EmbedChat from '@/components/customs/Iframe/EmbedChat';
// import Notes from '@/pages/mainpages/Notes';
// import ActiveNoteCard from '@/components/customs/Notes/ActiveNoteCard';
// import TranscriptionPage from '@/pages/mainpages/Transcription';

const PrivateRoutes = () => {
  return (
    <MainpageLayout>
      <Routes>
        <Route path="/" element={<VideoTranscription />} />

        <Route path="/*" element={<VideoTranscription />} />
      </Routes>
    </MainpageLayout>
  );
};

export default PrivateRoutes;

