import MainpageLayout from '@/layouts/MainpageLayout';
import { ChatDashboard, CreateChatBot } from '@/pages/mainpages';
import CreateInstructBot from '@/pages/mainpages/CreateInstructBot';
import Learn from '@/pages/mainpages/Learn';
import PublicAgents from '@/pages/publicpages/PublicAgents';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';

import SingleLearnAgent from '@/components/customs/Learn/SingleLearnAgent';
// import FolderView from '@/components/customs/MyFiles/FolderView';
import Chapter from '@/pages/mainpages/Chapter';
import ShareAgents from '@/pages/mainpages/ShareAgents';
import Summary from '@/pages/mainpages/Summary';
import ShareVideo from '@/pages/publicpages/ShareVideo';
// import ChatEmbed from '@/components/customs/ChatAgent/ChatEmbed';
import ChatCustomizationForChatBot from '@/components/customs/Iframe/ChatCustomizationForChatBot';
// import ChatCustomizationForInstructBot from '@/components/customs/Iframe/ChatCustomizationForInstructBot';
// import EmbedChat from '@/components/customs/Iframe/EmbedChat';
// import Notes from '@/pages/mainpages/Notes';
import ViewFolder from '@/components/customs/Agents/MyAgentsFolder/ViewFolder';
import NotesDashboard from '@/components/customs/Notes/NotesDashboard';
import NotesFileView from '@/components/customs/Notes/NotesFileView';
import ShareMessages from '@/pages/mainpages/ShareMessages';
// import ActiveNoteCard from '@/components/customs/Notes/ActiveNoteCard';
import MakeWithAiDashboard from '@/components/customs/MakeWithAi/MakeWithAiDashboard';
import WithActiveNote from '@/components/customs/Notes/WithActiveNote';
import CloseCaption from '@/pages/mainpages/CloseCaption';
import Connect from '@/pages/mainpages/Connect';
import SentenceContainer from '@/pages/mainpages/idioms/SentenceContainer';
import PrivacyPolicy from '@/pages/mainpages/PrivacyPolicy';
import TermsOfService from '@/pages/mainpages/TermsOfService';
import Transcript from '@/pages/mainpages/Transcript';

// import TranscriptionPage from '@/pages/mainpages/Transcription';

// const ChatCustomizationForInstructBot = lazy(
//   () => import('@/components/customs/Iframe/ChatCustomizationForInstructBot'),
// );

import ChatCustomizationForInstructBot from '@/components/customs/Iframe/ChatCustomizationForInstructBot';

// const EmbedChat = lazy(() => import('@/components/customs/Iframe/EmbedChat'));
import EmbedChat from '@/components/customs/Iframe/EmbedChat';

// const FolderView = lazy(
//   () => import('@/components/customs/MyFiles/FolderView'),
// );
import FilesDashboard from '@/components/customs/MyFiles/FilesDashboard';
import FolderView from '@/components/customs/MyFiles/FolderView';
import TranscriptionParent from '@/components/customs/Transcription/TranscriptionParent';
import UnderConstruction from '@/components/customs/UnderConstruction/UnderConstruction';
import ChatParent from '@/components/customs/Chat/ChatParent';
import TranslateDocument from '@/components/customs/Translate/TranslateDocument';
import AccountSettings from '@/pages/mainpages/AccountSettings';
import AgentsPage from '@/pages/mainpages/Agents';
import ChatPage from '@/pages/mainpages/Chat';
import ChatAgents from '@/pages/mainpages/ChatAgents';
import ChatHomepage from '@/pages/mainpages/ChatHomepage';
import ChatAgent from '@/pages/mainpages/ChatWithAgents';
import ChatWithVideo from '@/pages/mainpages/ChatWithVideo';
import FilesCollection from '@/pages/mainpages/FilesCollection';
import Home from '@/pages/mainpages/Home';
import Notes from '@/pages/mainpages/Notes';
import Create from '@/pages/mainpages/Salina/Create';
import Salina from '@/pages/mainpages/Salina/Salina';
import SharedChatPage from '@/pages/mainpages/ShareChat';
import VideoCloseCaption from '@/pages/mainpages/VideoCloseCaption';
import VideoTranscript from '@/pages/mainpages/VideoTranscript';
import VideoTranscriptionPage from '@/pages/mainpages/VideoTranscription';
import ViewCollection from '@/pages/mainpages/ViewCollection';

// const FilesCollection = lazy(() => import('@/pages/mainpages/FilesCollection'));
// const ChatPage = lazy(() => import('@/pages/mainpages/Chat'));
// const SharedChatPage = lazy(() => import('@/pages/mainpages/ShareChat'));
// const AgentList = lazy(() => import('@/pages/mainpages/AgentList'));
// const AgentsPage = lazy(() => import('@/pages/mainpages/Agents'));
// const TranscriptionPage = lazy(() => import('@/pages/mainpages/Transcription'));
// const VideoTranscriptionPage = lazy(
//   () => import('@/pages/mainpages/VideoTranscription'),
// );
// const Transcript = lazy(() => import('@/pages/mainpages/Transcript'));
// const CloseCaption = lazy(() => import('@/pages/mainpages/CloseCaption'));
// const ChatHomepage = lazy(() => import('@/pages/mainpages/ChatHomepage'));
// const ChatDashboard = lazy(() => import('@/pages/mainpages/ChatDashboard'));
// const Salina = lazy(() => import('@/pages/mainpages/Salina/Salina'));
// const ChatAgent = lazy(() => import('@/pages/mainpages/ChatWithAgents'));
// const ChatAgents = lazy(() => import('@/pages/mainpages/ChatAgents'));
// const Create = lazy(() => import('@/pages/mainpages/Salina/Create'));
// const AccountSettings = lazy(() => import('@/pages/mainpages/AccountSettings'));
// const ViewCollection = lazy(() => import('@/pages/mainpages/ViewCollection'));
// const Notes = lazy(() => import('@/pages/mainpages/Notes'));

// const UnderConstruction = lazy(
//   () => import('@/components/customs/UnderConstruction/UnderConstruction'),
// );
// const ChatWithVideo = lazy(() => import('@/pages/mainpages/ChatWithVideo'));

// Learn Components
// const SingleLearnAgent = lazy(
//   () => import('@/components/customs/Learn/SingleLearnAgent'),
// );
// const Chapter = lazy(() => import('@/pages/mainpages/Chapter'));
// const Summary = lazy(() => import('@/pages/mainpages/Summary'));

const PrivateRoutes = () => {
  return (
    <MainpageLayout>
      <Routes>
        <Route path="/" element={<Navigate to={MAIN_ROUTES.HOME} />} />
        <Route path={MAIN_ROUTES.HOME} element={<Home />} />

        <Route path={MAIN_ROUTES.AGENTS.CHAT_AGENTS} element={<ChatAgents />} />
        <Route path={PUBLIC_ROUTES.AGENTS_SHARE} element={<ShareAgents />} />
        <Route path={MAIN_ROUTES.CHAT_WITH_AGENTS} element={<ChatAgent />} />
        {/* <Route
          path={MAIN_ROUTES.TRANSCRIPTION}
          element={<TranscriptionPage />}
        /> */}

        {/* embed chat */}
        <Route
          path={MAIN_ROUTES.AGENTS.EMBED_CHAT_BOT_CUSTOMIZE}
          element={<ChatCustomizationForChatBot />}
        />
        <Route
          path={MAIN_ROUTES.AGENTS.EMBED_INSTRUCT_BOT_CUSTOMIZE}
          element={<ChatCustomizationForInstructBot />}
        />

        <Route
          path={MAIN_ROUTES.TRANSCRIPTION}
          element={<TranscriptionParent />}
        >
          {/* <Route index element={<Transcript />} /> */}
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

        <Route
          path={PUBLIC_ROUTES.AGENTS_MESSAGES}
          element={<ShareMessages />}
        />

        <Route path={MAIN_ROUTES.CONNECT} element={<Connect />} />

        <Route path={PUBLIC_ROUTES.EMBEDED_AGENT} element={<EmbedChat />} />

        <Route path={MAIN_ROUTES.VIDEO} element={<Salina hasTranscription />}>
          <Route
            path={MAIN_ROUTES.CHAT_WITH_VIDEO}
            element={<ChatWithVideo />}
          />
          <Route path={MAIN_ROUTES.CREATE} element={<Create />} />

          {/* LEARN page */}
          <Route path={MAIN_ROUTES.LEARN} element={<Learn />}>
            {/* <Route path={MAIN_ROUTES.CHAPTER} element={<Chapter />} /> */}
            <Route path={MAIN_ROUTES.SUMMARY} element={<Summary />} />

            <Route path=":agentName" element={<SingleLearnAgent />} />
          </Route>
        </Route>

        <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatHomepage />}>
          <Route path={MAIN_ROUTES.CHAT_HOMEPAGE} element={<ChatDashboard />} />
          <Route path=":collection" element={<ViewCollection />} />
        </Route>
        <Route path={PUBLIC_ROUTES.VIDEO_SHARE} element={<ShareVideo />} />

        <Route path={MAIN_ROUTES.CHAT} element={<ChatPage />} />

        <Route path={MAIN_ROUTES.DOCUMENT.VIEW} element={<ChatParent />}>
          <Route path={MAIN_ROUTES.DOCUMENT.CHAT} element={<ChatPage />} />
          <Route
            path={MAIN_ROUTES.DOCUMENT.TRANSLATE}
            element={<TranslateDocument />}
          />
          <Route
            path={MAIN_ROUTES.MAKE_WITH_AI}
            element={<MakeWithAiDashboard />}
          />
        </Route>

        {/*  my files */}
        <Route path={MAIN_ROUTES.FILES} element={<FilesCollection />}>
          <Route index element={<FilesDashboard />} />
          <Route path=":folderIdPath" element={<FolderView />} />
        </Route>

        <Route path={PUBLIC_ROUTES.SHARED_CHAT} element={<SharedChatPage />} />
        <Route path={MAIN_ROUTES.AGENTS.MY_AGENTS} element={<AgentsPage />}>
          <Route path=":folderIdPath" element={<ViewFolder />} />
        </Route>
        <Route
          path={MAIN_ROUTES.ACCOUNT_SETTINGS}
          element={<AccountSettings />}
        />
        <Route path={MAIN_ROUTES.CREDITS} element={<UnderConstruction />} />
        <Route
          path={PUBLIC_ROUTES.PRIVACY_POLICY}
          element={<PrivacyPolicy />}
        />
        <Route
          path={PUBLIC_ROUTES.TERMS_OF_SERVICE}
          element={<TermsOfService />}
        />
        <Route path={MAIN_ROUTES.AGENTS.DEFAULT} element={<PublicAgents />} />
        {/* create chat bot agent url */}
        <Route
          path={MAIN_ROUTES.AGENTS.CREATE_CHAT}
          element={<CreateChatBot />}
        />
        {/* agent chat bot edit url */}
        <Route
          path={MAIN_ROUTES.AGENTS.VIEW_CHAT_BOT}
          element={<CreateChatBot />}
        />
        {/* create instruct bot url */}
        <Route
          path={MAIN_ROUTES.AGENTS.INSTRUCT_CHAT}
          element={<CreateInstructBot />}
        />
        {/* agent instruct bot edit url */}
        <Route
          path={MAIN_ROUTES.AGENTS.VIEW_INSTRUCT_BOT}
          element={<CreateInstructBot />}
        />
        <Route
          path={MAIN_ROUTES.RELEASE_NOTES}
          element={<UnderConstruction />}
        />

        <Route path={MAIN_ROUTES.HOME} element={<Home />} />
        <Route path={MAIN_ROUTES.NOTES} element={<Notes />}>
          <Route index element={<NotesDashboard />} />
          <Route path=":noteId" element={<WithActiveNote />} />
          <Route path="folders">
            <Route path=":folderIdPath" element={<NotesFileView />}>
              <Route path=":noteId" element={<WithActiveNote />} />
            </Route>
          </Route>
        </Route>
        <Route path="/*" element={<Navigate to={MAIN_ROUTES.HOME} />} />
      </Routes>
    </MainpageLayout>
  );
};

export default PrivateRoutes;
