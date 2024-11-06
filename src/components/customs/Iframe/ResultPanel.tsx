import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSearchParams } from 'react-router-dom';
import { EmbedStore } from '@/zustand/stores/embedStore';
// import { TbClipboardList } from 'react-icons/tb';
import { useMemo } from 'react';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import Result from '@/assets/icons/Result';
import WorkHistory from '@/assets/icons/WorkHistory';
import { cn } from '@/lib/utils';
import ResultTab from './IframeSettings/ResultTab';
import HistoryTab from './HistoryTab';

type Props = {
  isEmbeded?: boolean;
};

const ResultPanel = ({ isEmbeded }: Props) => {
  const [searcParams] = useSearchParams();
  const themeColor = searcParams.get('themeColor');

  const getShadeColor = useMemo(() => {
    const shadeColor = IframeSettingsLang.Theme.options.find(
      (theme) => theme.color === themeColor,
    );
    return shadeColor;
  }, [themeColor]);

  const { tab, setTab } = EmbedStore();

  const changeTab = (activeTab: 'result' | 'history') => {
    setTab(activeTab);
  };

  return (
    <div className="bg-blue-500/0 h-[100%] rounded-md">
      <Tabs value={tab} className="w-[100%]">
        <div
          className="bg-red-500 pt-2 pb-4 px-3"
          style={{
            backgroundColor: getShadeColor?.shadeColor1 || themeColor!,
          }}
        >
          <TabsList
            className="text-black grid bg-transparent w-full grid-cols-2 h-[2rem] [&>*]:h-full [&>*]:px-3"
            // style={{
            //   backgroundColor: getShadeColor?.shadeColor1 || themeColor!,
            // }}
          >
            <TabsTrigger
              id="result-tab-resultpanel"
              onClick={() => changeTab('result')}
              value="result"
              className="data-[state=active]:font-semibold data-[state=active]:shadow-none flex items-center gap-2"
            >
              {/* <TbClipboardList
              className="aspect-square h bg-red-400/0 flex-shrink-0 rounded-full"
              style={{
                color: themeColor!,
                backgroundColor: getShadeColor?.shadeColor,
              }}
            /> */}

              <p
                className="p-[.3rem] text-black rounded-full flex justify-center items-center"
                style={{
                  backgroundColor:
                    tab === 'result' ? getShadeColor?.shadeColor : 'white',
                }}
              >
                <Result
                  className={cn(
                    'aspect-square w-[1rem] stroke-textPrimary-400',
                    tab === 'result' && 'text-primary-500 stroke-primary-500',
                  )}
                />
              </p>
              <p>Result</p>
            </TabsTrigger>
            <TabsTrigger
              id="history-tab-resultpanel"
              onClick={() => changeTab('history')}
              value="history"
              className="data-[state=active]:font-semibold data-[state=active]:shadow-none flex items-center gap-1"
            >
              <p
                className="p-[.3rem] rounded-full flex justify-center items-center"
                style={{
                  backgroundColor:
                    tab === 'history' ? getShadeColor?.shadeColor : 'white',
                }}
              >
                <WorkHistory
                  className={cn(
                    'aspect-square w-[1rem] stroke-textPrimary-400',
                    tab === 'history' && 'text-primary-500 stroke-primary-500',
                  )}
                  // color={themeColor!}
                />
              </p>
              <p>History</p>
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent
          value="result"
          className="bg-background-100 pl-4 mt-0"
          style={{
            backgroundColor: getShadeColor?.shadeColor || themeColor!,
          }}
        >
          <ResultTab isEmbeded={isEmbeded} />
        </TabsContent>
        <TabsContent className="mt-0" value="history">
          <HistoryTab isEmbeded={isEmbeded} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ResultPanel;
