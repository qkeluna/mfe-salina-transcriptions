/* eslint-disable no-underscore-dangle */
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { UserData } from '@/lib/typings/IUserDetailsResponse';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import PromptsPanel from './PromptsPanel';
import ResultPanel from './ResultPanel';

type Props = {
  agentDetails: IAgent;
  userData: UserData;
};
const EmbedInstructBot = ({ agentDetails, userData }: Props) => {
  const [searchParams] = useSearchParams();

  const themeColor = searchParams.get('themeColor');

  const getShadeColor = useMemo(() => {
    const shadeColor = IframeSettingsLang.Theme.options.find(
      (theme) => theme.color === themeColor,
    );
    return shadeColor;
  }, [themeColor]);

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
    <div
      className="overflow-hidden h-[100svh]"
      //   style={{
      //     border: `${frameThickness!} solid ${frameTheme!}`,
      //     borderRadius: frameRadius!,
      //   }}
    >
      <ResizablePanelGroup direction="horizontal" className="w-full">
        <ResizablePanel className="min-w-[10rem] break-words bg-background-100">
          <PromptsPanel
            prompts={inputs}
            role={agentDetails?.role || ''}
            name={agentDetails?.agent_name}
            description={agentDetails?.agent_description}
            avatar={agentDetails?.avatar!}
            userData={userData}
            editableContentPrompts={agentDetails?.prompt}
            referenceFileIds={agentDetails?.reference_files.map(
              (item) => item._id,
            )}
            isEmbeded
            // agentId={agentDetails?._id!}
          />
        </ResizablePanel>
        <ResizableHandle
          className="bg-black"
          // style={{ backgroundColor: getShadeColor?.shadeColor }}
        />
        <ResizablePanel
          className="min-w-[15rem] break-words bg-red-500/0"
          style={{ backgroundColor: getShadeColor?.shadeColor }}
        >
          <ResultPanel isEmbeded />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};

export default EmbedInstructBot;
