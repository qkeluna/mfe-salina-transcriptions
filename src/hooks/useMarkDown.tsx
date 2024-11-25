/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import CustomCode from '@/components/customs/CustomElements/CustomCode';
import { extractTimestampStart } from '@/lib/helpers/stringHelpers';
import { cn } from '@/lib/utils';
import '@/styles/CustomTable.css';

import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { toast } from '@/components/ui/use-toast';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { toastLang } from '@/lib/lang/toastLang';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMoveTime from './useMoveTime';

interface Props {
  id?: any;
  classCondition?: any;
  customP?: any;
  customA?: any;
  customLi?: any;
  customH1?: any;
  customH2?: any;
  customH3?: any;
  customH4?: any;
  customTable?: any;
  customTh?: any;
  customTd?: any;
  customeOl?: any;
  customCode?: string;
  customPre?: string;
  customUl?: string;
}

export type ChildrenProps = {
  children?: React.ReactNode;
  // node?: React.ReactNode;
  href?: string | undefined;
};

/**
 * Creates markdown elements with customizable styles.
 * Accepts various customization options for different HTML elements.
 *
 * @param {Object} params - The customization parameters.
 * @param {string} [params.id] - An optional identifier.
 * @param {string} [params.customP] - Custom styles for paragraph elements.
 * @param {string} [params.customA] - Custom styles for anchor elements.
 * @param {string} [params.customH1] - Custom styles for H1 elements.
 * @param {string} [params.customeOl] - Custom styles for ordered lists.
 * @param {string} [params.customLi] - Custom styles for list items.
 * @param {string} [params.customH2] - Custom styles for H2 elements.
 * @param {string} [params.customH3] - Custom styles for H3 elements.
 * @param {string} [params.customH4] - Custom styles for H4 elements.
 * @param {string} [params.customPre] - Custom styles for preformatted text.
 * @param {string} [params.customCode] - Custom styles for code elements.
 * @param {string} [params.customUl] - Custom styles for unordered lists.
 * @param {string} [params.customTable] - Custom styles for tables.
 * @param {string} [params.customTh] - Custom styles for table header cells.
 * @param {string} [params.customTd] - Custom styles for table data cells.
 */
export const markDownElements: any = ({
  id,
  customP,
  customA,
  customH1,
  customeOl,
  customLi,
  customH2,
  customH3,
  customH4,
  customPre,
  customCode,
  customUl,
  customTable,
  customTh,
  customTd,
}: Props) => {
  return {
    pre: ({ children, ...props }: ChildrenProps) => {
      return (
        <pre
          className={cn('relative text-text-paragraph', customPre)}
          {...props}
        >
          {children}
        </pre>
      );
    },
    p: ({ children, ...props }: ChildrenProps) => {
      return (
        <p
          className={cn(
            'whitespace-pre-line break-words text-sm leading-[22px] mt-2 mb-2 text-text-paragraph',
            customP,
          )}
          {...props}
        >
          {children}
        </p>
      );
    },
    li: ({ children, ...props }: ChildrenProps) => {
      return (
        <li
          className={cn(
            'ml-3 text-[14px] whitespace-normal mt-4 text-text-paragraph',
            customLi,
          )}
          {...props}
        >
          {children}
        </li>
      );
    },
    ul: ({ children, ...props }: ChildrenProps) => (
      <ul
        className={cn('list-disc ml-5 mt-4 mb-2 text-text-paragraph', customUl)}
        {...props}
      >
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: ChildrenProps) => (
      <ol
        className={cn(
          'list-decimal ml-5 mt-4 mb-2 text-text-paragraph',
          customeOl,
        )}
        {...props}
      >
        {children}
      </ol>
    ),
    h1: ({ children, ...props }: ChildrenProps) => {
      return (
        <h1
          className={cn(
            'mb-6 leading-[1.5rem] mt-4 text-text-paragraph',
            customH1,
          )}
          {...props}
        >
          {children}
        </h1>
      );
    },
    h2: ({ children, ...props }: ChildrenProps) => {
      return (
        <h2
          className={cn(
            'mb-6 leading-[1.5rem] mt-4 text-text-paragraph',
            customH2,
          )}
          {...props}
        >
          {children}
        </h2>
      );
    },
    h3: ({ children, ...props }: ChildrenProps) => {
      return (
        <h3
          className={cn(
            'mb-6 leading-[1.5rem] mt-4 text-text-paragraph',
            customH3,
          )}
          {...props}
        >
          {children}
        </h3>
      );
    },
    h4: ({ children, ...props }: ChildrenProps) => {
      return (
        <h4
          className={cn('mb-6 leading-[1.5rem] text-text-paragraph', customH4)}
          {...props}
        >
          {children}
        </h4>
      );
    },
    a: ({ children, ...props }: ChildrenProps) => {
      const { href } = props;
      const { jumpTime } = useMoveTime();
      const { setIsVideoPlaying, setShowPip, showVideo } = videoPlayerStore([
        'setIsVideoPlaying',
        'setShowPip',
        'showVideo',
      ]);
      const { setShowPdfViewer, setActivePdfID, activePdfID } = useMainStore([
        'setShowPdfViewer',
        'setActivePdfID',
        'activePdfID',
      ]);
      const { getURL } = bebotUploadService();

      if (href?.includes('salina') && !href?.includes('bebot')) {
        const timeStart = extractTimestampStart([href]);
        return (
          <div
            className={cn(
              'ml-1 mb-2 text-[#27286D] w-fit hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full inline-block',
            )}
            id="footnote-video"
            onMouseDown={() => {
              setIsVideoPlaying(false);
            }}
            onMouseUp={async () => {
              setTimeout(() => {
                if (showVideo === true) {
                  setShowPip(false);
                } else {
                  setShowPip(true);
                }
                setIsVideoPlaying(true);

                jumpTime({ time: Number(timeStart[0]), playVideo: true });
              }, 100);
            }}
            {...props}
          >
            {children}
          </div>
        );
      }

      if (href?.includes('bebot')) {
        const handleReferenceClick = async (url: string) => {
          const documentId = new URLSearchParams(new URL(url).search).get(
            'file_id',
          );

          const page = new URLSearchParams(new URL(url).search).get(
            'reference',
          );

          const params = {
            file_id: [documentId!],
          };

          if (
            activePdfID &&
            activePdfID.file._id === documentId &&
            activePdfID.page === page
          ) {
            return;
          }

          setShowPdfViewer(true);
          try {
            const response = await getURL(params);
            setActivePdfID({ file: response.data[0], page });
          } catch (error) {
            toast({
              variant: 'destructive',
              title: toastLang.error,
              description: 'Users need to be logged in to view PDF Reference',
            });
          }

          setShowPip(false);
          setShowPdfViewer(true);
        };

        return (
          <div className="inline-block" id="footnote-file">
            <div
              className="text-[#27286D] w-fit ml-1.5  flex items-center justify-center hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full"
              onMouseDown={() => {
                setIsVideoPlaying(false);
              }}
              onMouseUp={() => handleReferenceClick(href)}
              // @ts-ignore
              {...props}
            >
              {children}
            </div>
          </div>
        );
      }

      return (
        <a
          className={cn(
            'mb-2 text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-gray-500 hover:bg-primary-500/60 px-1 rounded-full',
            customA,
          )}
          target="_blank"
          {...props}
        >
          {children}
        </a>
      );
    },
    sup: ({ children, ...props }: ChildrenProps) => (
      <sub
        className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#e8f1ff] hover:bg-[#27286D] px-1 rounded-full"
        {...props}
      >
        {children}
      </sub>
    ),
    sub: ({ children, ...props }: ChildrenProps) => (
      <sub
        className="text-[#27286D] hover:text-white font-medium text-xs cursor-pointer bg-[#e8f1ff] hover:bg-[#27286D] px-1 rounded-full"
        {...props}
      >
        {children}
      </sub>
    ),
    code: ({ children, ...props }: ChildrenProps) => (
      <CustomCode
        chatId={id}
        inline={false}
        className={`${
          customCode || 'scrollbar border-none bg-[#e7ebef] custom-code'
        }`}
        {...props}
      >
        {children}
      </CustomCode>
    ),
    blockquote: ({ children, ...props }: ChildrenProps) => (
      <blockquote className="pl-6 mt-6 italic border-l-2 " {...props}>
        {children}
      </blockquote>
    ),
    table: ({ ...props }) => (
      <table
        className={`${customTable || 'custom-table overflow-auto'}`}
        {...props}
      />
    ),
    th: ({ ...props }) => (
      <th
        className={`${customTh} || 'custom-table th [&>:nth-child(2)]:bg-red-500'`}
        {...props}
      />
    ),
    td: ({ ...props }) => (
      <td
        className={`${customTd || 'custom-table w-full'}`}
        style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}
        {...props}
      />
    ),
  };
};
