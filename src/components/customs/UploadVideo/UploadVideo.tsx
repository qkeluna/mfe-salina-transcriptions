/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useEffect, useState } from 'react';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import FromComputer from './FromComputer';

interface Props {
  canUploadVideos?: boolean;
}

const UploadVideo = ({ canUploadVideos }: Props) => {
  const { resetState: resetUploadStore } = useUploadStore();
  const [activeMode, setActiveMode] = useState<'none' | 'upload' | 'link'>(
    'none',
  );

  useEffect(() => {
    resetUploadStore();
  }, []);

  return (
    <div className="w-full py-4 px-4 pb-6 sm:px-6 xs:px-10 min-w-0">
      {/* HEADINGS */}
      <div className="text-center">
        <Heading level={3} className="text-center font-bold mb-2 text-[#000]">
          {modalLang.uploadFiles.heading}
        </Heading>
        {canUploadVideos && (
          <>
            <SubHeading
              level={3}
              className="text-center mb-2 text-[#697586] font-medium"
            >
              {modalLang.uploadVideo.subHeading}
            </SubHeading>
            <br />
            <div className="mt-3 space-y-[.1rem]">
              <p className="text-[.77rem] text-[#697586CC] font-normal">
                {modalLang.uploadVideo.subSubHeading}
              </p>
            </div>
            <br />
          </>
        )}
      </div>

      {/* UPLOAD FROM COMPUTER */}
      {activeMode !== 'link' && (
        <FromComputer
          canUploadVideos={canUploadVideos}
          setActiveMode={setActiveMode}
        />
      )}

      {canUploadVideos && (
        <>
          {/* {activeMode === 'none' && (
            <Flex variant="centered" className="gap-4 my-8">
              <div className="border-t flex-1 border-[#CBD5E1]" />
              <BodyText level={4}>OR</BodyText>
              <div className="border-t flex-1 border-[#CBD5E1]" />
            </Flex>
          )} */}

          {/* INSERT YT LINK */}
          {/* {activeMode !== 'upload' && (
            <FromLink
              setActiveMode={setActiveMode}
              isInHomeCard={isInHomeCard}
              multipleFiles={multipleFiles}
            />
          )} */}
        </>
      )}
    </div>
  );
};

export default UploadVideo;
