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
import ShareVideo from '@/pages/publicpages/ShareVideo';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        <Route path={PUBLIC_ROUTES.VIDEO_SHARE} element={<ShareVideo />} />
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
