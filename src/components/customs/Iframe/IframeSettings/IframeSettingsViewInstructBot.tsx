/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { ArrowDownHalfTriangle } from '@/assets/icons';
import { Button } from '@/components/ui';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import EmbedPreview from '../EmbedPreview';
import AvatarSettings from './AvatarSettings';
import ButtonLabelSettings from './ButtonLabelSettings';
import ButtonStyleSettings from './ButtonStyleSettings';
import FormFieldSettings from './FormFieldSettings';
import FrameSizeSettings from './FrameSizeSettings';
import FrameStyleSettings from './FrameStyleSettings';
import ThemeSettings from './ThemeSettings';

type Props = {
  agentDetails: IAgent;
};

const IframeSettingsViewInstructBot = ({ agentDetails }: Props) => {
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const themeColorFromParams = searchParams.get('themeColor');
  const avatarFromParams = searchParams.get('avatar');
  const buttonLabelFromParams = searchParams.get('buttonLabel');
  const formFieldStyleFromParams = searchParams.get('formFieldStyle');
  const formFieldThicknessFromParams = searchParams.get('formFieldThickness');
  const fieldBorderColorFromParams = searchParams.get('fieldBorderColor');
  const buttonStyleFromParams = searchParams.get('buttonStyle');
  const frameStyleFromParams = searchParams.get('frameStyle');
  const frameThemeFromParams = searchParams.get('frameTheme');
  const frameThicknessFromParams = searchParams.get('frameThickness');
  const frameRadiusFromParams = searchParams.get('frameRadius');
  const frameHeightFromParams = searchParams.get('frameHeight');
  const frameWidthFromParams = searchParams.get('frameWidth');

  const handleEmbedPreviewMode = () => {
    setModalConfig({
      modalOpen: true,
      modalChildren: <EmbedPreview />,
      modalClass: 'w-[min(90%,50rem)] pt-4 px-6 pb-8 overflow',
    });
  };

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
          prev.set(
            'themeColor',
            `${IframeSettingsLang.Theme.options[0].color}`,
          );
          return prev;
        },
        { replace: true },
      );
    }

    if (!buttonLabelFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('buttonLabel', 'false');
          return prev;
        },
        { replace: true },
      );
    }

    if (!formFieldStyleFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('formFieldStyle', 'line');
          return prev;
        },
        { replace: true },
      );
    }

    if (!formFieldThicknessFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('formFieldThickness', '1px');
          return prev;
        },
        { replace: true },
      );
    }

    if (!fieldBorderColorFromParams) {
      setSearchParams(
        (prev) => {
          prev.set(
            'fieldBorderColor',
            `${IframeSettingsLang.Theme.options[1].color}`,
          );
          return prev;
        },
        { replace: true },
      );
    }

    if (!buttonStyleFromParams) {
      setSearchParams(
        (prev) => {
          prev.set('buttonStyle', `outline`);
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
          prev.set('frameWidth', '800px');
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
    <div className="scrollbar bg-red-500/0 h-[calc(100svh-3.6rem)] pb-1 px-3 flex flex-col">
      <div className="flex items-center gap-2 pb-5 sticky top-0 pt-3 bg-white z-10">
        <p
          className="font-medium text-lg cursor-pointer"
          onClick={() => navigate(`${MAIN_ROUTES.AGENTS.MY_AGENTS}`)}
        >
          My Agents
        </p>
        <ArrowDownHalfTriangle className="w-5 -rotate-90" />
        <p className="font-semibold text-lg">
          {ellipseText(agentDetails?.agent_name as string, 20)}
        </p>
      </div>

      <div className="space-y-5">
        <ThemeSettings />
        <AvatarSettings />
        <ButtonLabelSettings />
        <FormFieldSettings />
        <ButtonStyleSettings />
        <FrameStyleSettings />
        <FrameSizeSettings />
      </div>

      <Button
        className="w-fit flex-shrink-0 mt-auto"
        onClick={handleEmbedPreviewMode}
      >
        Preview
      </Button>
    </div>
  );
};

export default IframeSettingsViewInstructBot;
