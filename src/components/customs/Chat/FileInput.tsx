/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { CircledClose } from '@/assets/icons';
import Upload from '@/assets/icons/Upload';
import { Button } from '@/components/ui';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { MAXIMUM_FILES } from '@/lib/constants';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { fileTypeChecker } from '@/lib/helpers/stringHelpers';
import { modalLang } from '@/lib/lang/modalLang';
import { cn } from '@/lib/utils';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { CaretRightIcon } from '@radix-ui/react-icons';
import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import BodyText from '../Typography/BodyText';
import Flex from '../Wrappers/Flex';

interface Props {
  refetch: () => void;
}

const FileInput = ({ refetch }: Props) => {
  const hiddenFileInput = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<Array<File>>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [dragging, setDragging] = useState<boolean>(false);

  const { logsParameter: geoInfo } = useLogStore();
  const { setUploadFileModalOpen } = useChatStore(['setUploadFileModalOpen']);
  const { currentRoomId } = useChatroomStore();
  const { setCurrentFileId } = useFileStore();
  const { setSelectedPlatform, setSelectedSearchSource } = useMainStore([
    'setSelectedPlatform',
    'setSelectedSearchSource',
  ]);
  const { upload } = bebotUploadService();
  const {
    mutateAsync: uploadMutation,
    isLoading,
    // error: fileUploadError,
  } = useMutation(upload);

  const uploadChecker = (file: any) => {
    if (files.length === MAXIMUM_FILES) return;
    setError('');

    const isAlreadyUploaded = files.filter(
      (uploaded: File) => uploaded.name === file.name,
    ).length;

    if (isAlreadyUploaded) {
      return setError(modalLang.uploadVideo.err.upload.exist);
    }

    if (fileTypeChecker(file.name)) {
      handleFileUpload(file);
      return;
    }
    setError(modalLang.uploadVideo.err.upload.fileType);
  };

  const handleFileUpload = (file: any) => {
    setFiles([file]);
  };

  const dropHandler = (e: any) => {
    e.preventDefault();
    const filesFromDrop = Array.from(e.dataTransfer.files);
    // filesFromDrop.map((file: any) => handleVideoFileUpload(file));

    filesFromDrop.map((file: any) => uploadChecker(file));
  };

  const dragOver = (e: DragEvent<HTMLDivElement>, isOver: boolean) => {
    e.preventDefault();
    setDragging(isOver);
  };

  const changeEvent = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();

    const filesFromInput: any = e.target.files;
    const arrayOfFiles = Array.from(filesFromInput);

    // handleVideoFileUpload(arrayOfFiles[0]);
    // uploadChecker(arrayOfFiles[0]);

    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    arrayOfFiles?.map((file: any) => uploadChecker(file));
  };

  const removeFile = (name: string) => {
    const filtered = files.filter((file: File) => file.name !== name);

    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.value = '';
    }

    setFiles(filtered);
  };

  const handleSubmitUpload = async (file: File[]) => {
    try {
      const response = await uploadMutation({
        file_upload: file,
        platform: 'unified',
        chat_room_id: currentRoomId as string,
        logs_parameter: geoInfo
          ? {
              ip: geoInfo.ip,
              city: geoInfo.city,
              region: geoInfo.region,
              country: geoInfo.country,
              country_name: geoInfo.country_name,
              country_code: geoInfo.country_code,
              country_code_iso3: geoInfo.country_code_iso3,
              latitude: geoInfo.latitude,
              longitude: geoInfo.longitude,
            }
          : undefined,
      });
      setCurrentFileId(response.files[0].file_id);
      refetch();
      setUploadFileModalOpen(false);
      // add action if success
    } catch (err) {
      console.error(err);
    }
  };

  const submitHandler = (e: any) => {
    e.preventDefault();
    handleSubmitUpload(files);
    setLoading(false);
    setSelectedPlatform('bebot');
    setSelectedSearchSource(undefined);
  };

  useEffect(() => {
    // setActiveMode(!files.length ? 'none' : 'upload');

    setError(
      files.length >= MAXIMUM_FILES
        ? modalLang.uploadVideo.err.upload.limit
        : '',
    );
  }, [files.length]);

  return (
    <form onSubmit={submitHandler}>
      <label>
        <div
          className={`w-full mb-2 cursor-pointer rounded-lg border  px-2 py-1 transition-colors hover:border-primary-500 group ${
            dragging ? 'border-primary-500' : 'border-gray-500'
          }`}
          onDragOver={(e) => dragOver(e, true)}
          onDragLeave={(e) => dragOver(e, false)}
          onDrop={dropHandler}
        >
          <Flex variant="betweenCentered" className="w-full gap-2">
            <Upload className={cn('[&>path]:fill-primary-500 w-[5rem]')} />
            <div>
              <p className="text-base font-semibold">Supported Files</p>
              <p className="text-sm lowercase text-secondary-300">
                {modalLang.uploadFiles.validFiles}
              </p>
            </div>
            <CaretRightIcon width={30} height={30} />
          </Flex>
          <input
            id="file-input-files"
            type="file"
            name="file"
            accept="application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain"
            onChange={changeEvent}
            ref={hiddenFileInput}
            hidden
          />
        </div>
      </label>

      {files?.map((file: File, ind) => (
        <div
          className="w-full rounded-md mb-2 py-2 px-4 border border-[rgba(0, 0, 0, 0.15) relative"
          key={`${file.name}-${ind}`}
        >
          <Flex variant="betweenCentered" className="gap-2">
            <div className="w-11/12">
              <BodyText
                level={4}
                className="font-bold truncate w-full group-hover:underline"
              >
                {ellipseText(file.name, 35)}
              </BodyText>

              <BodyText level={5}>{bytesToMB(file.size)} MB</BodyText>
            </div>
            <CircledClose
              className="w-4 cursor-pointer hover:fill-red-400 duration-300 transition-colors"
              onClick={() => removeFile(file.name)}
            />
          </Flex>
        </div>
      ))}

      {!!error.length && (
        <BodyText level={5} className="text-red-500 my-2 font-bold">
          {error}
        </BodyText>
      )}

      {!!files.length && (
        <Button
          id="upload-video-button-file"
          variant="secondary"
          disabled={
            // (!!error.length &&
            //   error === modalLang.uploadVideo.err.upload.exist) ||
            loading
          }
          className="w-full"
          type="submit"
          loading={loading || isLoading}
        >
          {modalLang.uploadVideo.btn}
        </Button>
      )}
    </form>
  );
};

export default FileInput;
