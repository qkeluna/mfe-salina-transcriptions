/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable radix */
/* eslint-disable react/self-closing-comp */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import useMediaQuery from '@/hooks/useMediaQuery';
import { IReferenceClickPayload } from '@/lib/typings/IBebotChatroom';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';
import { useLocation } from 'react-router-dom';

interface PdfViewerProps {
  width?: string;
  showPdfViewer?: boolean;
}

interface Reference {
  referenceClick: IReferenceClickPayload;
}

interface PDFWindow extends Window {
  PDFViewerApplication: any;
}

const PdfViewer = ({ width, showPdfViewer }: PdfViewerProps) => {
  const pdfRef = useRef<HTMLIFrameElement>(null);
  const ViewerRef = useRef(null);
  const {
    // showPdfViewer,
    setShowPdfViewer,
    setShowMakeWithAiContent,
    querySentence,
    isReferenceClicked,
  } = useMainStore([
    'setShowPdfViewer',
    'setShowMakeWithAiContent',
    'querySentence',
    'isReferenceClicked',
  ]);
  const { pathname } = useLocation();

  const isPortrait = useMediaQuery('(orientation: portrait');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const getReference = () => {
    const reference = sessionStorage.getItem('salina-chatroom-reference');

    if (reference) {
      return JSON.parse(reference) as Reference;
    }
    return null;
  };

  useEffect(() => {
    const reference = getReference();
    if (reference) {
      setShowPdfViewer(true);
    } else {
      setShowPdfViewer(false);
    }
  }, []);

  useEffect(() => {
    if (ViewerRef && ViewerRef.current) {
      if (showPdfViewer) {
        gsap.to(ViewerRef.current, {
          duration: 0.2,
          x: 0,
          opacity: 1,
          ease: 'power2.inOut',
        });
      } else {
        // gsap.to(ViewerRef.current, {
        //   duration: 0.2,
        //   x: window.innerWidth,
        //   opacity: 0,
        //   ease: 'power2.inOut',
        // });
        gsap.to(ViewerRef.current, {
          duration: 0.2,
          x: 0,
          opacity: 1,
          ease: 'power2.inOut',
        });
      }
    }
  }, [showPdfViewer]);

  // highlight an array of strings in the pdf viewer
  const highlightTextInPDF = (iframe: HTMLIFrameElement): void => {
    const iframeWindow = iframe.contentWindow as PDFWindow;
    if (!iframeWindow || !iframeWindow.PDFViewerApplication) return;

    const { PDFViewerApplication } = iframeWindow;
    if (PDFViewerApplication.initialized && PDFViewerApplication.eventBus) {
      PDFViewerApplication.eventBus.dispatch('find', {
        type: 'find',
        query: querySentence,
        caseSensitive: false,
        findPrevious: false,
        highlightAll: true,
        phraseSearch: true,
      });
    } else {
      setTimeout(() => highlightTextInPDF(iframe), 100);
    }
  };

  // highlight text in the pdf viewer on reference click
  useEffect(() => {
    if (!pdfRef.current || querySentence.length === 0 || !isReferenceClicked)
      return;

    if (isReferenceClicked) {
      const iframe = pdfRef.current;

      const onIframeLoad = (): void => {
        highlightTextInPDF(iframe);
      };

      iframe.addEventListener('load', onIframeLoad);

      if (
        iframe.contentWindow &&
        (iframe.contentWindow as PDFWindow).PDFViewerApplication
      ) {
        highlightTextInPDF(iframe);
      }

      return () => {
        iframe.removeEventListener('load', onIframeLoad);
      };
    }
  }, [querySentence, isReferenceClicked]);

  let result: string = '';

  if (showPdfViewer) {
    result = width ?? 'hidden';
  } else {
    result = 'hidden';
  }

  return (
    <motion.div
      ref={ViewerRef}
      className={cn(
        'border-l border-stroke-card pl-1 relative right-auto h-auto bg-transparent text-text-paragraph',
        result,
        (isPortrait || !isDesktopView) &&
          'z-10 absolute right-0 h-full bg-background-main',
        !isDesktopView && 'w-[85%]',
      )}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, type: 'spring', ease: 'easeOut', delay: 0 }}
    >
      <div className="flex items-center justify-between py-2 px-2">
        <div className="font-[600] text-lg truncate w-[90%] text-text-paragraph">
          {getReference()?.referenceClick?.file_details?.file_name || ''}
        </div>

        <FiX
          className="cursor-pointer"
          size={24}
          onClick={() => {
            setShowPdfViewer(false);

            if (pathname.includes('makewithai')) {
              setShowMakeWithAiContent(true);
            }
          }}
        />
      </div>

      <iframe
        className="w-full h-[calc(100vh-100px)] px-2 !border-0 
          !outline-0 
          !bg-background-main scrollbar rounded-md"
        title="PDF Viewer"
        ref={pdfRef}
        src={`/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
          getReference()?.referenceClick?.file_details?.file_url || '',
        )}#page=${getReference()?.referenceClick?.page}`}
      />
    </motion.div>
  );
};

export default PdfViewer;
