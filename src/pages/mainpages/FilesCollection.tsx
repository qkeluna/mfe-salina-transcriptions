/* eslint-disable import/no-named-as-default */
/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/iframe-has-title */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
import {
  ArrowDownHalfTriangle,
  BackToTopIcon,
  Close,
  File,
  Playlist,
} from '@/assets/icons';
import { Button } from '@/components/ui';

import DropdownSort from '@/components/customs/Agents/DropdownSort/DropdownSort';
import FilesSortComponent from '@/components/customs/MyFiles/FilesSortComponent';
import { myFilesLang } from '@/lib/lang/myFIlesLang';

// import SingleFolder from '@/components/customs/MyFiles/SingleFolder';
import CreateUpdateFolder from '@/components/customs/MyFiles/CreateUpdateFolder';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useRef, useState } from 'react';
// import { Progress } from '@/components/ui/progress';
import FileTypeSort from '@/components/customs/MyFiles/FileTypeSort';
import Searchbar from '@/components/customs/MyFiles/Searchbar';
import {
  Outlet,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
// import DeleteModal from '@/components/customs/MyFiles/DeleteModal';
import Folder2 from '@/assets/icons/Folder2';
import SortIcon from '@/assets/icons/SortIcon';
import DeleteModal from '@/components/customs/MyFiles/DeleteModal';
import FolderMenus from '@/components/customs/MyFiles/FolderMenus';
import UploadVideo from '@/components/customs/UploadVideo/UploadVideo';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CONFIG } from '@/config/config';
import { getActiveSortName } from '@/lib/helpers/stringHelpers';
import { homeLang } from '@/lib/lang/homeLang';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useUploadStore } from '@/zustand/stores/useUploadStore';
import { CaretDownIcon, SlashIcon } from '@radix-ui/react-icons';
import sign from 'jwt-encode';
// import Video from '@/components/customs/Video/VideoJSContainer';

const FilesCollection = () => {
  const scrollbarRef = useRef<HTMLDivElement | null>(null);
  const { reset } = useAppEvents(['reset']);
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folderIdPath } = useParams();
  const { folder, resetFolder } = useFolderStore();
  const { resetSingleFile, pdfViewerDetailes } = useFileStore();
  const { setIsListLayout, isListLayout, singleFile } = useFileStore();
  const {
    downloadInProgress,
    resetState: resetDownloadState,
    uploadToApp,
  } = useUploadStore();
  const [searchParams] = useSearchParams();
  const activeSort = searchParams.get('sort');
  const activeType = searchParams.get('type');

  // * set visiblity for back to top button
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    if (scrollbarRef.current?.scrollTop! > 800) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const scrollToTop = () => {
    scrollbarRef?.current?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    resetFolder();
    resetSingleFile();
    setIsListLayout(false);
    resetDownloadState();
  }, []);

  useEffect(() => {
    const currentContainer = scrollbarRef.current;
    currentContainer?.addEventListener('scroll', toggleVisibility);
    return () => {
      currentContainer?.removeEventListener('scroll', toggleVisibility);
    };
  }, [scrollbarRef]);

  return (
    <div
      className={cn(
        'rounded-none relative w-full pb-10 bg-input-and-foreground-main text-text-paragraph grid grid-cols-[1fr] transition-all duration-200 ease-in-out gap-4 overflow-hidden', // h-[calc(100vh-3.5rem)]
        isListLayout && 'grid-cols-[1fr_1fr] ',
      )}
    >
      {/* <AllFolders /> */}
      {/* repeat(auto-fill,minmax(90px,1fr)) */}

      {/* <div className="bg-red-500 h-[5rem] scrollbar">
        {tracker.map((item) => {
          return (
            <div className="grid grid-cols-2 bg-blue-500">
              <div>
                {item.map((innerItem) => {
                  return (
                    <>
                      {innerItem.type === 'user' && <div>user</div>}
                      {innerItem.type === 'bot' && <div>assistant</div>}
                    </>
                  );
                })}
              </div>
              {item[1] && (
                <div className="sticky top-0 bg-yellow-500 h-fit">
                  {item[1].activity}
                </div>
              )}
            </div>
          );
        })}
      </div> */}

      <div
        ref={scrollbarRef}
        className="scrollbar relative flex-1 bg-red-500/0 py-4 h-full"
      >
        <div className="px-6 space-y-[1rem]">
          <div
            className={`flex flex-col justify-between items-start w-full bg-red-500/0 h-[2.5rem] mb-10 ${isListLayout ? 'min-[850px]:flex-row min-[850px]:items-center min-[850px]:mb-0' : 'min-[445px]:flex-row min-[445px]:items-center min-[445px]:mb-0'}`}
          >
            <Breadcrumb>
              <BreadcrumbList
                className={cn('flex items-center', folderIdPath && 'gap-4')}
              >
                <BreadcrumbItem className="flex w-fit">
                  <BreadcrumbLink
                    className={cn(
                      'text-2xl font-semibold text-text-paragraph',
                      folderIdPath &&
                        'cursor-pointer text-xl text-textPrimary-500 hover:underline',
                    )}
                    onClick={() => navigate('/files')}
                  >
                    My Files
                  </BreadcrumbLink>
                </BreadcrumbItem>

                <BreadcrumbSeparator>
                  {folderIdPath && folder.folderName ? (
                    <SlashIcon className="text-textPrimary-500" />
                  ) : (
                    ''
                  )}
                </BreadcrumbSeparator>
                <BreadcrumbItem className="flex gap-2">
                  <BreadcrumbLink className="truncate max-w-[20rem] text-xl font-semibold hover:underline cursor-default bg-red-500/0 ">
                    {folderIdPath ? folder.folderName : ''}
                  </BreadcrumbLink>
                  <BreadcrumbLink>
                    {folderIdPath && folder.folderName && (
                      <div className="hover:bg-gray-200 rounded-full px-0.5 flex items-center">
                        <DropdownSort
                          icon={
                            <ArrowDownHalfTriangle className="w-5 text-textPrimary-500" />
                          }
                          sortChildren={
                            <FolderMenus
                              folderName={folder.folderName}
                              folderId={folderIdPath!}
                              insideFolder
                              folderType="file"
                            />
                          }
                          buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent p-0 pt-1 m-0 h-full hover:bg-transparent"
                        />
                      </div>
                    )}
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {folderIdPath === undefined && (
              <div className="flex gap-3 pt-0.5">
                <Button
                  id="create-folder-button-files-collection"
                  disabled={!singleFile.hasFiles}
                  className="px-3 text-sm font-medium items-center py-1.5 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
                  icon={<Folder2 className="w-4 h-4" />}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // const asd = isInMobileDevice();

                    // console.log(asd);
                    setModalConfig({
                      modalOpen: true,
                      modalChildren: <CreateUpdateFolder />,
                      modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                    });
                  }}
                >
                  {myFilesLang.createFolderLang}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    asChild
                    disabled={
                      uploadToApp.UploadedFiles.length !== 0 ||
                      downloadInProgress
                    }
                  >
                    <Button
                      id="upload-file-button-files-collection"
                      icon={
                        <File
                          className="font-light"
                          width={16}
                          height={16}
                          color="white"
                        />
                      }
                      className="px-3 text-sm font-medium py-1.5 bg-accent-main hover:bg-button-new-chat/80"
                      size="sm"
                    >
                      {myFilesLang.uploadFileLang}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        id="add-file-button-home"
                        onClick={() => {
                          setModalConfig({
                            modalChildren: <UploadVideo canUploadDocuments />,
                            modalOpen: true,
                            onClose: () => reset(),
                            modalClass: 'w-full max-w-[570px]',
                          });
                        }}
                        className="gap-2"
                      >
                        <File width={20} height={20} color="#050505" />
                        {homeLang.searchBar.fileLabel}
                        {/* </Button> */}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        id="upload-video-button-home"
                        onClick={() => {
                          // setModalConfig({
                          //   modalChildren: <UploadVideo canUploadVideos />,
                          //   modalOpen: true,
                          //   onClose: () => reset(),
                          //   modalClass: 'w-full max-w-[570px]',
                          // });

                          const signedToken = sign(
                            { access_token: user.token },
                            CONFIG.ACCESS_SECRET,
                          );

                          if (CONFIG.SALINA_TRANSCODER_URL) {
                            window.location.href = `${CONFIG.SALINA_TRANSCODER_URL}?token=${signedToken}`;
                          }

                          // if (
                          //   window.location.origin.includes('ai-dev.salina.app')
                          // ) {
                          //   window.location.href = `https://ai-dev.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
                          // } else if (
                          //   window.location.origin.includes('localhost')
                          // ) {
                          //   window.location.href = `http://localhost:5173/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
                          // } else if (
                          //   window.location.origin.includes('staging')
                          // ) {
                          //   window.location.href = `https://ai-staging.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
                          // } else if (window.location.origin.includes('beta')) {
                          //   window.location.href = `https://ai-beta.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}`;
                          // }
                        }}
                        className="gap-2"
                      >
                        <Playlist width={20} height={20} color="#050505" />
                        {homeLang.searchBar.videoLabel}
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>

          <div
            className={cn(
              'flex gap-2 bg-red-500/0 w-full max-[605px]:flex-wrap max-[605px]:gap-3',
              isListLayout && 'max-[1240px]:flex-wrap max-[1240px]:gap-3',
            )}
          >
            <div
              className={cn(
                'max-[615px]:w-full',
                isListLayout && 'max-[1200px]:w-full',
              )}
            >
              <Searchbar
                className={cn(
                  'max-[615px]:w-full',
                  isListLayout && 'max-[1200px]:w-full',
                )}
              />
            </div>

            <div>
              <DropdownSort
                buttonClassName="bg-background-main text-text-paragraph border-stroke-main hover:bg-hover-main hover:text-text-paragraph"
                buttonChildClass="flex-row-reverse gap-1"
                icon={<CaretDownIcon className="h-4 w-4 opacity-50 ml-auto" />}
                disabled={!singleFile.hasFiles}
                name={
                  getActiveSortName({
                    menuItems: myFilesLang.fileTypes,
                    paramsValue: activeType!,
                  }).label || 'File Type'
                }
                sortChildren={<FileTypeSort location="my-files" />}
              />
            </div>

            <div>
              <DropdownSort
                icon={
                  <SortIcon className="w-[16px] h-[16px] flex-shrink-0 mr-auto" />
                }
                innerChildClass="mr-auto block"
                disabled={!singleFile.hasFiles}
                buttonClassName="ml-auto w-[6rem] bg-background-main text-text-paragraph border-stroke-main hover:bg-hover-main hover:text-text-paragraph"
                name={
                  getActiveSortName({
                    menuItems: myFilesLang.menuItem,
                    paramsValue: activeSort!,
                  }).label || 'Sort'
                }
                sortChildren={<FilesSortComponent />}
              />
            </div>
          </div>
        </div>

        <div className=" bg-blue-500/0 px-5 mt-6">
          <Outlet />
        </div>

        {isVisible && (
          <div className="bg-transparent sticky bottom-20 flex justify-end pointer-events-none pr-8">
            <Button
              id="back-to-top-button-files-collection"
              className="h-fit w-fit p-1 bg-white pointer-events-auto"
              variant="ghost"
              icon={<BackToTopIcon className="w-[2.5rem]" />}
              onClick={scrollToTop}
            />
          </div>
        )}
      </div>

      <DeleteModal />

      {isListLayout && (
        <div className="bg-red-500/0 flex-1 p-1 shadow min-w-0">
          <div className="flex w-full justify-between p-2">
            <p className="font-semibold bg-red-500/0 truncate w-[90%]">
              {pdfViewerDetailes.fileName}
            </p>
            <button
              id="close-button-files-collection"
              type="button"
              onClick={() => setIsListLayout(false)}
            >
              <Close className={cn('w-4')} />
            </button>
          </div>

          <iframe
            className="w-full h-[calc(100vh-7rem)] !border-0 
        !outline-0 
        !bg-white scrollbar rounded-md"
            title="PDF Viewer"
            // ref={pdfRef}
            src={`/pdfjs-3.7.107-dist/web/viewer.html?file=${encodeURIComponent(
              pdfViewerDetailes.url,
            )}`}
          />
        </div>
      )}
    </div>
  );
};

export default FilesCollection;
