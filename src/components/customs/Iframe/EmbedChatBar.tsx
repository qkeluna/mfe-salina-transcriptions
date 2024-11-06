/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/control-has-associated-label */
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LuPaintbrush } from 'react-icons/lu';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { Icon } from '@iconify/react';
import { BUBOY } from '@/shared/endpoints/endpoints';
import _ from 'lodash';
import { FiPaperclip } from 'react-icons/fi';
import { Button, Input } from '@/components/ui';
import { useAuthStore } from '@/zustand/stores/authStore';
import { Flex } from '../Wrappers';

type Props = {
  agentPrompt: string;
};

const EmbedChatBar = ({ agentPrompt }: Props) => {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const [validateForm, setValidateForm] = useState({
    message: true,
  });

  const { botResponse, setBotResponseForEmbed, setUserMessage } =
    useChatBotResponseStore();
  const { user } = useAuthStore();

  const [searchParams] = useSearchParams();
  const themeColor = searchParams.get('themeColor');
  const accessTokenFromParams = searchParams.get('accessToken');

  const findColor = useMemo(() => {
    const shadeColor = IframeSettingsLang.Theme.options.find(
      (theme) => theme.color === themeColor,
    );
    return shadeColor;
  }, [themeColor]);

  const handleTestPromptSubmit = () => {
    const xhr = new XMLHttpRequest();
    // setBotResponse('');

    const formData = new FormData();
    formData.append('role', agentPrompt);
    formData.append('instructions', `${textAreaRef.current?.value}`);
    formData.append('access_token', accessTokenFromParams!);
    formData.append('user_id', user?._id);

    xhr.open('POST', BUBOY.AGENTS.LLM.TEST_PROMPT);
    // setBot((prev: any) => ({
    //   ...prev,
    //   isTyping: true,
    //   isFetching: true,
    // }));

    setBotResponseForEmbed({ isTyping: true, isFetching: true });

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
      //   setBot((prev) => ({
      //     ...prev,
      //     isFetching: false,
      //   }));

      setBotResponseForEmbed({ isFetching: false });

      if (event.currentTarget.status === 500) {
        // setBot((prev) => ({
        //   ...prev,
        //   isTyping: false,
        // }));

        setBotResponseForEmbed({ isTyping: false });
      }

      if (event.currentTarget.status === 400) {
        // const response = JSON.parse(xhr.responseText);
        // const errorMessage: string = response.message;
        // const errorMessageToCatch = 'The document';

        // setBot((prev) => ({
        //   ...prev,
        //   isTyping: false,
        // }));

        setBotResponseForEmbed({ isTyping: false });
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
          //   setBot((prev) => ({
          //     ...prev,
          //     message: joinText.substring(0, index),
          //   }));

          setBotResponseForEmbed({
            chatJoinedTextResponse: joinText.substring(0, index),
          });
        }

        // If the specified text is not found, return the original string

        setTimeout(() => {
          //   setBot((prev) => ({
          //     ...prev,
          //     isTyping: false,
          //   }));

          setBotResponseForEmbed({
            isTyping: false,
          });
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

        // setBot((prev) => ({
        //   ...prev,
        //   message: joinText,
        // }));

        setBotResponseForEmbed({
          chatJoinedTextResponse: joinText,
        });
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

  return (
    <Flex
      variant="centered"
      className="w-full px-3 flex-col gap-2"
      style={{
        // borderBottomLeftRadius: `calc(${frameRadius!} / 2)`,
        // borderBottomRightRadius: `calc(${frameRadius!} / 2)`,
        backgroundColor: `${findColor?.shadeColor || '#E8F1FF'}`,
        // backgroundColor: `#E8F1FF`,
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
      <Flex variant="centered" className="bg-white rounded-md gap-2 px-2 over">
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
          id="attach-file-button-chatembed"
          type="button"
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
          // className="h-[2.3rem]"
          onClick={handleTestPromptSubmit}
          style={{ backgroundColor: themeColor! }}
          disabled={botResponse.isTyping || validateForm.message}
        >
          <Icon
            className=""
            icon="fluent:send-24-filled"
            color="#ffffff"
            width="21"
            height="21"
          />
        </Button>
      </Flex>
    </Flex>
  );
};

export default EmbedChatBar;
