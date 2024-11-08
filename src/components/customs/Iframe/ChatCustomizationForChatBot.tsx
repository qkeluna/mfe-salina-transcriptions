/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable jsx-a11y/iframe-has-title */
import { Button, Input } from '@/components/ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowDownHalfTriangle } from '@/assets/icons';
import { copyText } from '@/lib/helpers/copyText';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { LuPaintbrush } from 'react-icons/lu';
import { FiPaperclip } from 'react-icons/fi';
import { cn } from '@/lib/utils';
// import { toast } from '@/components/ui/use-toast';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BUBOY } from '@/shared/endpoints/endpoints';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import _ from 'lodash';
import { useMutation } from 'react-query';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { CONFIG } from '@/config/config';
import { ellipseText } from '@/lib/helpers/ellipseText';
import IframeSettingsView from './IframeSettings/IframeSettingsView';
import WidgetSettings from './WidgetSettings';
import { Flex } from '../Wrappers';
import UserChat from './UserChat';
import BotChat from './BotChat';

const ChatCustomizationForChatBot = () => {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const parentChat = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { search } = location;

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const [userMessage, setUserMessage] = useState('');

  const [validateForm, setValidateForm] = useState({
    message: true,
  });

  const [bot, setBot] = useState({
    message: '',
    isTyping: false,
    isFetching: false,
  });

  const { user, salinaToken } = useAuthStore();
  const scrollToBotom = useScrollToBottom();

  const frameRadius = searchParams.get('frameRadius');
  const frameThickness = searchParams.get('frameThickness');
  const frameTheme = searchParams.get('frameTheme');
  const themeColor = searchParams.get('themeColor');
  const agentIdFromParams = searchParams.get('agentId');
  const frameHeightFromParams = searchParams.get('frameHeight');
  const frameWidthFromParams = searchParams.get('frameWidth');
  const hasFrameStyleFromParams = searchParams.get('frameStyle') === 'on';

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

  const { getAgentsDao } = userAgentService();
  const {
    data: agentData,
    mutateAsync: getAgent,
    isLoading: isFetchingAgent,
  } = useMutation(getAgentsDao);

  const agentsDataMemo = useMemo(() => {
    if (agentData) {
      return agentData.data[0];
    }
    return null;
  }, [agentData]);

  const findColor = useMemo(() => {
    const shadeColor = IframeSettingsLang.Theme.options.find(
      (theme) => theme.color === themeColor,
    );
    return shadeColor;
  }, [themeColor]);

  // const [botResponse, setBotResponse] = useState('');
  // const [isBotTyping, setIsBotTyping] = useState(false);

  const handleTestPromptSubmit = () => {
    const xhr = new XMLHttpRequest();
    // setBotResponse('');

    const formData = new FormData();
    formData.append('role', `${agentData?.data[0].prompt}`);
    formData.append('instructions', `${textAreaRef.current?.value}`);
    formData.append('access_token', user?.token as string);
    formData.append('user_id', user?._id);

    xhr.open('POST', BUBOY.AGENTS.LLM.TEST_PROMPT);
    setBot((prev) => ({
      ...prev,
      isTyping: true,
      isFetching: true,
    }));

    if (textAreaRef.current) {
      setUserMessage(textAreaRef.current.value);
      textAreaRef.current.value = '';
    }

    // setMessages([
    //   {
    //     _id: '1',
    //     chat_thread_id: [],
    //     role: 'assistant',
    //     content: '',
    //     suggested_replies: [],
    //     date_created: '',
    //     date_updated: '',
    //     is_context_cleared: false,
    //     feedback: null,
    //     files: {
    //       file_name: '',
    //       file_size: '',
    //     },
    //     is_pinned: false,
    //   },
    // ]);

    xhr.onprogress = (event: any) => {
      setBot((prev) => ({
        ...prev,
        isFetching: false,
      }));

      if (event.currentTarget.status === 500) {
        setBot((prev) => ({
          ...prev,
          isTyping: false,
        }));
      }

      if (event.currentTarget.status === 400) {
        // const response = JSON.parse(xhr.responseText);
        // const errorMessage: string = response.message;
        // const errorMessageToCatch = 'The document';

        setBot((prev) => ({
          ...prev,
          isTyping: false,
        }));
      }

      if (xhr.responseText.includes('{"data": [')) {
        const splitText = xhr.responseText.split('}{');
        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );

        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        const index = joinText.indexOf('"data": [');

        // If the specified text is found, remove characters starting from that position
        if (index !== -1) {
          setBot((prev) => ({
            ...prev,
            message: joinText.substring(0, index),
          }));
        }

        // If the specified text is not found, return the original string

        setTimeout(() => {
          setBot((prev) => ({
            ...prev,
            isTyping: false,
          }));
        }, 1000);
      } else {
        const splitText = xhr.responseText.split('}{');
        const cleanText = splitText.map((item) =>
          item
            .replace(`"content": "`, '')
            .replace(/"$/, '')
            .replace('{', '')
            .replace('}', '')
            .replace('\\"', '"')
            .replace('\\n\\n', '\n\n')
            .replace('\\n', '\n'),
        );

        const finalText = cleanText.join('').replace(/"$/, '');
        const joinText = finalText.replace(/\\u([\dA-Fa-f]{4})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        });

        setBot((prev) => ({
          ...prev,
          message: joinText,
        }));
      }
    };

    // xhr.onerror = () => {
    //   setIsPromptError(true);
    // };

    xhr.send(formData);

    // toast({
    //   variant: 'destructive',
    //   title: toastLang.error,
    //   description: errorLang.fillRequiredFields,
    // });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTestPromptSubmit();
    }
  };

  const handleSetMessage = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { value } = e.target;
    setValidateForm({
      message: !value.trim(),
    });
  };

  const debounceHandler = _.debounce(handleSetMessage, 500);

  const Iframevalue = `<iframe id="Salina-Iframe" loading="eager" src="${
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
  }" ${
    hasFrameStyleFromParams
      ? `style={{ border: '${frameThickness!} solid ${frameTheme!}', borderRadius: '${frameRadius!}' }}`
      : ''
  }></iframe>`;

  useEffect(() => {
    if (bot.isTyping) {
      // console.log('asd');
      scrollToBotom(parentChat);
    }
  }, [bot.message, bot.isFetching]);

  useEffect(() => {
    if (agentIdFromParams) {
      getAgent({ _id: agentIdFromParams, user_id: user?._id });
    }
  }, [agentIdFromParams]);

  return (
    <div className="bg-red-500/0 rounded-md grid grid-cols-2 w-full gap-4">
      <div className="scrollbar bg-white rounded-md px-4 py-4 h-[calc(100vh-5rem)]">
        <Button
          id="back-button-chatcustom"
          className="hover:bg-transparent hover:underline"
          variant="ghost"
          onClick={() => navigate(-2)}
        >
          Back to agent
        </Button>
        <Tabs defaultValue="iFrame" className="w-[100%]">
          <TabsList className="grid w-[10rem] grid-cols-2 h-full [&>*]:py-2 [&>*]:px-3">
            <TabsTrigger
              id="widget-tab-chatbot"
              value="widget"
              className="data-[state=active]:font-semibold"
            >
              Widget
            </TabsTrigger>
            <TabsTrigger
              id="iframe-tab-chatbot"
              value="iFrame"
              className="data-[state=active]:font-semibold"
            >
              IFrame
            </TabsTrigger>
          </TabsList>
          <TabsContent value="widget">
            <WidgetSettings />
          </TabsContent>
          <TabsContent value="iFrame">
            <IframeSettingsView />
          </TabsContent>
        </Tabs>
      </div>

      <div className="bg-blue-500/0 rounded-md h-[calc(100vh-5rem)] space-y-[.5rem]">
        <div className="bg-white rounded-md p-3">
          <div className="flex">
            <p className="text-[1.4rem] font-semibold">Embed Code</p>
            <div className="flex">
              <ArrowDownHalfTriangle className="w-[1rem] rotate-90" />
              <ArrowDownHalfTriangle className="w-[1rem] -rotate-90 -translate-x-[.4rem]" />
            </div>
          </div>

          <div className="flex gap-2">
            <p
              title={Iframevalue}
              className="border-2 border-slate-300 rounded-md px-[.5rem] py-[.2rem] flex-1 truncate"
            >
              {Iframevalue}
            </p>
            <Button
              id="copy-button-chatcustom"
              className="py-1 px-4 h-8"
              onClick={() => copyText(Iframevalue)}
            >
              Copy Code
            </Button>
          </div>
        </div>

        <div className="bg-[#E8EDF2] h-[calc(100vh-11.5rem)] rounded-md flex justify-center items-center overflow-hidden">
          {/* <iframe
            id="NVERCMABIJ"
            loading="eager"
            src="http://localhost:5173/agent/embed?agent=chatbot&chatThreadId=65d2ab772718f1677e0e43c5&agentId=65d2ab772718f1677e0e43c0"
            className="border border-black w-full h-full"
          /> */}

          {agentsDataMemo && (
            <div
              className={cn(
                'bg-white w-[90%] h-[80%] grid grid-rows-[1fr_5rem]',
              )}
              style={{
                ...(hasFrameStyleFromParams && { borderRadius: frameRadius! }),
                ...(hasFrameStyleFromParams && {
                  border: `${frameThickness} solid ${frameTheme}`,
                }),
              }}
            >
              <div
                ref={parentChat}
                className="scrollbar px-10 pt-10 space-y-[1rem] pb-5"
              >
                {/* bot */}
                {agentsDataMemo && (
                  <BotChat
                    avatarUrl={agentsDataMemo.avatar!}
                    agentName={agentsDataMemo?.agent_name || 'Assistant'}
                    isHistory
                    welcomeMessage={agentData?.data[0].welcome_message}
                  />
                )}

                {/* user */}
                {userMessage && (
                  <UserChat
                    name={ellipseText(user?.username!, 20)}
                    avatarUrl={`${CONFIG.API_URL}${user?.profile_image}`}
                    message={userMessage}
                  />
                )}

                {(bot.message !== '' || bot.isFetching) && (
                  <BotChat
                    avatarUrl={agentsDataMemo.avatar!}
                    agentName={agentsDataMemo?.agent_name || 'Assistant'}
                    isFetching={bot.isFetching}
                    botResponse={bot.message}
                  />
                )}
              </div>

              <Flex
                className="w-full p-4 flex-col gap-2"
                // style={{ borderRadius: `${frameRadius ? frameRadius / 2 : 0}` }}
                style={{
                  ...(hasFrameStyleFromParams && {
                    borderBottomLeftRadius: `calc(${frameRadius!} / 2)`,
                    borderBottomRightRadius: `calc(${frameRadius!} / 2)`,
                  }),

                  backgroundColor: `${findColor?.shadeColor}`,
                }}
              >
                {/* {fileList.length > 0 && !chat.botIsTyping ? (
                  <Button
                    title={fileList[0].name}
                    variant="outline"
                    className="text-xs font-medium h-6 px-2 py-1 flex items-center gap-1 bg-white"
                    // onClick={() => handleClick()} // This line is commented out, make sure handleClick is defined
                    icon={
                      <CloseCircleOutlined
                        className="hover:fill-primary-500"
                        onClick={() => setFileList([])}
                      />
                    }
                    disabled={
                      !!(
                        chat.fileProgress &&
                        chat.fileProgress <= 100 &&
                        chat.fileStatus === 'Processing'
                      )
                    }
                  >
                    {ellipseText(fileList[0].name, 25)}
                  </Button>
                ) : null} */}
                <Flex
                  variant="centered"
                  className="bg-white rounded-md gap-2 px-2 over"
                >
                  <LuPaintbrush size={30} />
                  <textarea
                    ref={textAreaRef}
                    id="chat-with-agent-input"
                    // value={message}
                    tabIndex={0}
                    rows={1}
                    placeholder="Message"
                    className="py-4 px-2 rounded-md text-start w-full m-0 resize-none text-[#171719]  focus:ring-0 focus-visible:ring-0 text-[16px] md:text-sm focus-visible:ring-slate-950 outline-none"
                    style={{
                      overflowY: 'hidden',
                      fontFamily: 'Inter',
                      backgroundColor: 'white',
                      outlineWidth: '0px',
                    }}
                    spellCheck="false"
                    onChange={debounceHandler}
                    onKeyDown={onKeyDown}
                  />

                  <button
                    id="attach-file-button-chatbot"
                    type="button"
                    disabled
                    className="bg-transparent hidden shadow-none text-slate-500"
                    // onClick={() => console.log('asd')}
                    title="Attach a file"
                  >
                    <FiPaperclip size={25} />

                    <Input
                      id="fileuploadEmbed"
                      type="file"
                      multiple={false}
                      // onChange={(e) => {
                      //   const { files } = e.target;

                      //   if (files && files.length > 0) {
                      //     setFileList([files[0]] as File[]);
                      //   } else {
                      //     setFileList([]);
                      //   }
                      // }}
                      // ref={hiddenFileInput}
                      className="hidden"
                      accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, text/csv"
                    />
                  </button>
                  <Button
                    id="chat-with-agent-button"
                    onClick={handleTestPromptSubmit}
                    style={{ backgroundColor: themeColor! }}
                    disabled={bot.isTyping || validateForm.message}
                  >
                    <Icon
                      className="max-md:h-[24px] max-md:w-[24px]"
                      icon="fluent:send-24-filled"
                      color="#ffffff"
                      width="21"
                      height="21"
                    />
                  </Button>
                </Flex>
              </Flex>
            </div>
          )}
          {!agentsDataMemo && !isFetchingAgent && (
            <div className="bg-white w-[25rem] h-[25rem] flex justify-center items-center">
              No Agent Found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatCustomizationForChatBot;
