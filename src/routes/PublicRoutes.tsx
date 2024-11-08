import EmbedChat from '@/components/customs/Iframe/EmbedChat';
import PublicLayout from '@/layouts/PublicLayout';
import {
  AccountVerify,
  ChangePassword,
  ForgotPassword,
  Login,
  Register,
  Verify,
} from '@/pages/auths';
import OAuth from '@/pages/auths/OAuth';
import { ShareChat } from '@/pages/mainpages';
import PrivacyPolicy from '@/pages/mainpages/PrivacyPolicy';
import ShareAgents from '@/pages/mainpages/ShareAgents';
import ShareMessages from '@/pages/mainpages/ShareMessages';
import TermsOfService from '@/pages/mainpages/TermsOfService';
import PublicAgents from '@/pages/publicpages/PublicAgents';
import ShareVideo from '@/pages/publicpages/ShareVideo';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        <Route path={PUBLIC_ROUTES.AGENTS} element={<PublicAgents />} />
        <Route path={PUBLIC_ROUTES.VIDEO_SHARE} element={<ShareVideo />} />
        <Route path={PUBLIC_ROUTES.SHARED_CHAT} element={<ShareChat />} />
        <Route path={PUBLIC_ROUTES.AGENTS_SHARE} element={<ShareAgents />} />
        <Route
          path={PUBLIC_ROUTES.AGENTS_MESSAGES}
          element={<ShareMessages />}
        />
        <Route path={PUBLIC_ROUTES.EMBEDED_AGENT} element={<EmbedChat />} />
        <Route
          path={PUBLIC_ROUTES.PRIVACY_POLICY}
          element={<PrivacyPolicy />}
        />
        <Route
          path={PUBLIC_ROUTES.TERMS_OF_SERVICE}
          element={<TermsOfService />}
        />
        {/* Auth routes */}
        <Route path={AUTH_ROUTES.LOGIN} element={<Login />} />
        <Route path={AUTH_ROUTES.OATH} element={<OAuth />} />
        <Route path={AUTH_ROUTES.REGISTER} element={<Register />} />
        <Route path={AUTH_ROUTES.VERIFY} element={<Verify />} />
        <Route path={AUTH_ROUTES.ACCOUNT_VERIFY} element={<AccountVerify />} />
        <Route path={AUTH_ROUTES.FORGOT} element={<ForgotPassword />} />
        <Route path={AUTH_ROUTES.CHANGE} element={<ChangePassword />} />
        <Route path="/*" element={<Navigate to={AUTH_ROUTES.LOGIN} />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
