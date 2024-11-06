/* eslint-disable no-underscore-dangle */
import { useAuthStore } from '@/zustand/stores/authStore';
import { useLocation, useSearchParams } from 'react-router-dom';

const EmbedPreview = () => {
  const { search } = useLocation();
  const { user } = useAuthStore();

  const [searchParams] = useSearchParams();
  const hasFrameStyleFromParams = searchParams.get('frameStyle') === 'on';
  const frameTheme = searchParams.get('frameTheme');
  const frameThickness = searchParams.get('frameThickness');
  const frameRadius = searchParams.get('frameRadius');

  return (
    <div className="space-y-2">
      <p className="font-medium text-[1.4rem]">Preview</p>
      <iframe
        id="Salina-Iframe-InstructBot"
        loading="lazy"
        title="Salina-Iframe-InstructBot-preview"
        src={`${window.location.origin}/agent/embed${search}&userId=${user?._id}&accessToken=${user?.token}`}
        width="100%"
        height="500px"
        style={{
          ...(hasFrameStyleFromParams && {
            border: `${frameThickness!} solid ${frameTheme!}`,
            borderRadius: frameRadius!,
          }),
          //   backgroundColor: 'red',
        }}
      />
    </div>
  );
};

export default EmbedPreview;

//   animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
//   '@keyframes pulse': {
//     '0%': {
//       transform: 'scale(1)',
//     },
//     '50%': {
//       transform: 'scale(1.1)',
//     },
//     '100%': {
//       transform: 'scale(1)',
//     },
//   },
