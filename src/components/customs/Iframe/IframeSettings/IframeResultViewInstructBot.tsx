/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { ArrowDownHalfTriangle } from '@/assets/icons';
import { Button } from '@/components/ui';
import { copyText } from '@/lib/helpers/copyText';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useLocation, useSearchParams } from 'react-router-dom';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { useMemo } from 'react';
import { useAuthStore } from '@/zustand/stores/authStore';
import ResultPanel from '../ResultPanel';
import PromptsPanel from '../PromptsPanel';

type Props = {
  agentDetails: IAgent;
};
const IframeResultViewInstructBot = ({ agentDetails }: Props) => {
  const { user, salinaToken } = useAuthStore();

  const location = useLocation();
  const { search } = location;

  const [searchParams] = useSearchParams();
  const themeColor = searchParams.get('themeColor');
  const frameTheme = searchParams.get('frameTheme');
  const frameThickness = searchParams.get('frameThickness');
  const frameRadius = searchParams.get('frameRadius');
  const frameHeightFromParams = searchParams.get('frameHeight');
  const frameWidthFromParams = searchParams.get('frameWidth');
  const hasFrameStyleFromParams = searchParams.get('frameStyle') === 'on';

  const getShadeColor = useMemo(() => {
    const shadeColor = IframeSettingsLang.Theme.options.find(
      (theme) => theme.color === themeColor,
    );
    return shadeColor;
  }, [themeColor]);

  const extractor = (valueFromparams: string) => {
    let numericValueFromParams: string | undefined;
    let unitFromParams: string | undefined;

    if (valueFromparams !== null) {
      numericValueFromParams = valueFromparams.match(/\d+/)?.[0];
      unitFromParams = valueFromparams.match(/[a-zA-Z]+/)?.[0];
    }

    return {
      numericValueFromParams,
      unitFromParams,
    };
  };

  const {
    numericValueFromParams: heightNumericValue,
    unitFromParams: heightUnitValue,
  } = extractor(frameHeightFromParams!);

  const {
    numericValueFromParams: widthNumericValue,
    unitFromParams: widthUnitValue,
  } = extractor(frameWidthFromParams!);

  const Iframevalue = `<iframe id="Salina-Iframe-InstructBot" loading="eager" src="${
    window.location.origin
  }/agent/embed${search}&userId=${user?._id}&accessToken=${user?.token}&t1=${salinaToken.access_token}&t2=${salinaToken.refresh_token}" width="${
    widthUnitValue === 'percent'
      ? `${widthNumericValue}%`
      : frameWidthFromParams
  }" height="${
    heightUnitValue === 'auto'
      ? 'auto'
      : heightUnitValue === 'percent'
        ? `${heightNumericValue}%`
        : frameHeightFromParams
  }" style={{ backgroundColor: 'white',
  ${
    hasFrameStyleFromParams
      ? `border: '${frameThickness!} solid ${frameTheme!}', borderRadius: '${frameRadius!}'`
      : ''
  }
  }}></iframe>`;

  // ${getShadeColor?.shadeColor}

  const inputs = useMemo(() => {
    if (Array.isArray(agentDetails?.prompt_variables)) {
      const combinedKeyValuePair = agentDetails?.prompt_variables.map(
        (item) => ({
          key: item.display_name,
          value: item.value,
          mode: item.mode,
          tool: item.tools,
        }),
      );
      return combinedKeyValuePair;
    }
    return [];
  }, [agentDetails?.prompt_variables]);

  return (
    <div className="gap-5 flex flex-col h-full p-5">
      <header className=" bg-background-100 rounded-md p-3 border-stroke-card border">
        <div className="flex items-center gap-2">
          {/* // grid grid-cols-[1fr_7rem] gap-2 */}
          <div className="flex flex-shrink-0 ">
            <p className="text-[1.4rem] font-semibold">Embed Code</p>
            <div className="flex">
              <ArrowDownHalfTriangle className="w-[1rem] rotate-90" />
              <ArrowDownHalfTriangle className="w-[1rem] -rotate-90 -translate-x-[.4rem]" />
            </div>
          </div>
          <p className="border border-stroke-card rounded-md px-3 py-2 truncate">
            {Iframevalue}
          </p>
          <Button onClick={() => copyText(Iframevalue, 'Successfully Copied!')}>
            Copy Code
          </Button>
        </div>
      </header>

      <div
        className="rounded-md flex-1 overflow-hidden min-w-0"
        style={{
          ...(hasFrameStyleFromParams && {
            border: `${frameThickness!} solid ${frameTheme!}`,
            borderRadius: frameRadius!,
          }),
        }}
      >
        <ResizablePanelGroup direction="horizontal" className="w-full">
          <ResizablePanel className="min-w-[10rem] break-words bg-background-100">
            <PromptsPanel
              prompts={inputs}
              role={agentDetails?.role || ''}
              name={agentDetails?.agent_name}
              description={agentDetails?.agent_description}
              avatar={agentDetails?.avatar!}
              editableContentPrompts={agentDetails?.prompt}
              userData={user}
              referenceFileIds={agentDetails?.reference_files.map(
                (item) => item._id,
              )}
              // agentId={agentDetails?._id!}
            />
          </ResizablePanel>
          <ResizableHandle
            withHandle
            className="bg-black"
            // style={{ backgroundColor: getShadeColor?.shadeColor }}
          />
          <ResizablePanel
            className="min-w-[15rem] break-words bg-red-500/0"
            style={{ backgroundColor: getShadeColor?.shadeColor }}
          >
            <ResultPanel />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default IframeResultViewInstructBot;
