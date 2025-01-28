import PublicLayout from '@/layouts/PublicLayout';
import ShareVideo from '@/pages/publicpages/ShareVideo';
import { PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Route, Routes } from 'react-router-dom';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        <Route path={PUBLIC_ROUTES.VIDEO_SHARE} element={<ShareVideo />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
