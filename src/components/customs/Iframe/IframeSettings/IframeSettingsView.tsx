import { useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import AvatarSettings from './AvatarSettings';
import ChatSoundSettings from './ChatSoundSettings';
import FrameSizeSettings from './FrameSizeSettings';
import FrameStyleSettings from './FrameStyleSettings';
import ThemeSettings from './ThemeSettings';
import WelcomeTextSettings from './WelcomeTextSettings';

const IframeSettingsView = () => {
  // const style = 'grid grid-cols-[15rem_1fr]';

  const [searchParams, setSearchParams] = useSearchParams();
  // const location = useLocation();
  // const { state } = location;

  const themeColorFromParams = searchParams.get('themeColor');
  const avatarFromParams = searchParams.get('avatar');
  const welcomeTextFromParams = searchParams.get('welcomeText');
  const chatSoundFromParams = searchParams.get('chatSound');
  const frameStyleFromParams = searchParams.get('frameStyle');
  const frameThemeFromParams = searchParams.get('frameTheme');
  const frameThicknessFromParams = searchParams.get('frameThickness');
  const frameRadiusFromParams = searchParams.get('frameRadius');
  const frameHeightFromParams = searchParams.get('frameHeight');
  const frameWidthFromParams = searchParams.get('frameWidth');

  useEffect(() => {
    if (!avatarFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('avatar', 'operatorsLogo');
          return prev;
        },
        { replace: true },
      );
    }

    if (!themeColorFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('themeColor', '#27286D');
          return prev;
        },
        { replace: true },
      );
    }

    if (!welcomeTextFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('welcomeText', 'Hello');
          return prev;
        },
        { replace: true },
      );
    }

    if (!chatSoundFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('chatSound', 'false');
          return prev;
        },
        { replace: true },
      );
    }

    if (!frameStyleFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('frameStyle', 'on');
          return prev;
        },
        { replace: true },
      );
    }

    if (!frameThemeFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('frameTheme', '#0E1629');
          return prev;
        },
        { replace: true },
      );
    }

    if (!frameThicknessFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('frameThickness', '1px');
          return prev;
        },
        { replace: true },
      );
    }

    if (!frameRadiusFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('frameRadius', '1px');
          return prev;
        },
        { replace: true },
      );
    }

    if (!frameWidthFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('frameWidth', '500px');
          return prev;
        },
        { replace: true },
      );
    }

    if (!frameHeightFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('frameHeight', '500px');
          return prev;
        },
        { replace: true },
      );
    }
  }, []);

  return (
    <div className="bg-red-500/0">
      <div className="space-y-[2rem] bg-red-500/0 pb-4 rounded-md">
        <ThemeSettings />
        <AvatarSettings />
        <WelcomeTextSettings />
        <ChatSoundSettings />
        <FrameStyleSettings />
        <FrameSizeSettings />
      </div>
    </div>
  );
};

export default IframeSettingsView;
