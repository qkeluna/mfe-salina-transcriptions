/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */

import LogoWord from "@/assets/New Salina Logo Words.svg";
import Logo from "@/assets/New_Salina_WebP.webp";
import NotificationBanner from "@/components/custom/Banner/NotificationBanner";
import Sidebar from "@/components/custom/Sidebar/Sidebar";
import Button from "@/components/ui/button";
import { Toaster } from "@/components/ui/toaster";
import { CONFIG } from "@/config/config";
import { ILayout } from "@/lib/types/ILayout";

import { cn } from "@/lib/utils";
// import getUserDetails from "@/services/getUserDetails";
import { useAuthStore } from "@/zustand/stores/authStore";
import { PlusIcon } from "@radix-ui/react-icons";
import { useEffect, useState } from "react";
// import { useSearchParams } from "react-router-dom";

const MainpageLayout = ({ className, children }: ILayout) => {
  // Toggle sidebar
  const { setUser, setAccessToken } = useAuthStore();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  // const [searchParams] = useSearchParams();
  // const token = searchParams.get("token"); //this should be a jwt token that needs to be decoded

  // const { data: userDetailsResponse } = getUserDetails().displayUserDetails(
  //   token as string
  // );
  // const { data: userDetailsResponse } = getUserDetails().displayUserDetails(
  //   token as string
  // );

  // const user = useMemo(
  //   () =>
  //     userDetailsResponse && userDetailsResponse.data
  //       ? userDetailsResponse.data
  //       : undefined,
  //   [userDetailsResponse]
  // );

  const defaultClass =
    "overflow-y-auto h-[calc(100vh-54px)] flex flex-col w-full scrollbar";

  // const items = [
  //   {
  //     key: "5",
  //     label: (
  //       <div className="flex flex-col items-start">
  //         <div className="hover:bg-slate-100 p-2 w-full cursor-pointer rounded-md">
  //           <p className="">Username</p>
  //           <p className="text-[.8rem] truncate w-[80%] bg-red-500/0 mt-2 font-normal">
  //             {user?.username
  //               ? ellipseText(user?.username, 15)
  //               : ellipseText(
  //                   `${user?.first_name} ${user?.last_name}` || "username",
  //                   15
  //                 )}
  //           </p>
  //         </div>
  //         <hr className="w-full m-1" />
  //       </div>
  //     ),
  //     // className: 'hover:bg-slate-100 p-2 cursor-pointer',
  //     // onClick: () => {
  //     //   window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
  //     // },
  //     // icon: (
  //     //   <UserOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
  //     // ),
  //   },
  //   {
  //     key: "2",
  //     label: "Account Settings",
  //     className: "hover:bg-slate-100 p-2 cursor-pointer",
  //     onClick: () => {
  //       window.location.href =
  //         "https://app-staging.salina.app/account/settings";
  //     },
  //     // icon: (
  //     //   <UserOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
  //     // ),
  //   },
  //   {
  //     key: "6",
  //     label: "Credits",
  //     className: "hover:bg-slate-100 p-2 cursor-pointer",
  //     onClick: () => {
  //       window.location.href = "https://app-staging.salina.app/account/credits";
  //     },
  //     // icon: (
  //     //   <UserOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
  //     // ),
  //   },
  //   {
  //     key: "3",
  //     label: "Release Notes",
  //     className: "hover:bg-slate-100 p-2 cursor-pointer",
  //     onClick: () => {
  //       window.location.href = "https://app-staging.salina.app/release-notes";
  //     },
  //     // icon: (
  //     //   <BulbOutlined className=" text-base hover:text-primary-500 hover:bg-transparent" />
  //     // ),
  //   },
  // ];

  // useEffect(() => {
  //   if (user) {
  //     setUser(user);
  //   }
  // }, [user]);

  useEffect(() => {
    const salina_user_session = localStorage.getItem("unified_salina_user");

    if (!salina_user_session || !CONFIG.SALINA_URL) {
      window.location.href = `${CONFIG.SALINA_URL}`;
      // if (window.location.origin.includes("ai-beta")) {
      //   window.location.href = "https://ai-beta.salina.app/";
      //   return;
      // }

      // window.location.href = "https://ai-staging.salina.app/";
      return;
    }

    const parseUserInfo = JSON.parse(salina_user_session);

    if (!parseUserInfo.state.user || !parseUserInfo.state.salinaToken) {
      window.location.href = `${CONFIG.SALINA_URL}`;
      // if (window.location.origin.includes("ai-beta")) {
      //   window.location.href = "https://ai-beta.salina.app/";
      //   return;
      // }
      // window.location.href = "https://ai-staging.salina.app/";
      return;
    }

    if (parseUserInfo.state.user._id === "") {
      window.location.href = `${CONFIG.SALINA_URL}`;
      // if (window.location.origin.includes("ai-beta")) {
      //   window.location.href = "https://ai-beta.salina.app/";
      //   return;
      // }
      // window.location.href = "https://ai-staging.salina.app/";
      return;
    }

    setUser(parseUserInfo.state.user);
    setAccessToken(parseUserInfo.state.salinaToken);

    // if (!token) {
    //   window.location.href = "https://app-staging.salina.app/";
    // }
  }, []);

  return (
    <div
      className={cn(
        "w-full bg-white !overflow-hidden flex flex-col",
        className
      )}
    >
      <div>
        <NotificationBanner />
      </div>

      {isSidebarOpen && (
        <div className="w-screen h-full fixed inset-0 bg-gray-900 opacity-25 z-[5]"></div>
      )}

      <div
        className={cn(
          "flex items-start justify-start h-screen" // has banner h-[calc(100svh-1rem)]
        )}
      >
        <div
          className={cn(
            "hidden cursor-pointer w-[64px] bg-background-500 h-full pb-6 md:flex flex-col items-center select-none border-0 border-r border-solid border-gray-500",
            // isInEmbedAgentCustomizePage && 'bg-background-100',
            isSidebarOpen &&
              "flex w-[250px] items-start fixed top-0 left-0 z-10"
          )}
          // onContextMenu={(e) => {
          //   e.preventDefault(); // Prevent default right-click behavior
          //   window.open(MAIN_ROUTES.HOME, '_blank', 'noopener,noreferrer'); // Open link in a new tab
          // }}
        >
          {/* <ReloadLink
                to={MAIN_ROUTES.HOME}
                handleClick={() => {
                  resetMainStore();
                  reset();
                  resetChatWithVideo();
                  resetChatroom();
                  resetFiles();
                  setIsVideoAttaching(false);
                  setVideoDetails(undefined);
                  setShowPdfViewer(false);
                  setActivePdfID(undefined);
                }}
              > */}

          {/* Sidebar Mobile Header */}

          {isSidebarOpen ? (
            <div className="w-full border-b border-borderColor-400">
              <div className="flex items-center justify-between w-[80%] mx-4">
                <div className="flex items-center justify-start gap-4">
                  <a href={"/"}>
                    <img
                      src={Logo}
                      alt="unified-salina-logo"
                      className="w-9 h-9"
                    />
                  </a>
                  <a
                    href={"/"}
                    className="flex justify-center items-center cursor-pointer"
                    // onContextMenu={(e) => {
                    //   e.preventDefault(); // Prevent default right-click behavior
                    //   window.open(
                    //     MAIN_ROUTES.HOME,
                    //     '_blank',
                    //     'noopener,noreferrer',
                    //   ); // Open link in a new tab
                    // }}
                  >
                    <img
                      className="w-14 h-14"
                      src={LogoWord}
                      onClick={() => {
                        window.location.href = `${CONFIG.SALINA_URL}`;
                        // if (window.location.origin.includes("ai-beta")) {
                        //   window.location.href = "https://ai-beta.salina.app/";
                        //   return;
                        // }
                        // window.location.href = "https://ai-staging.salina.app/";
                      }}
                      alt="unified-salina-logo-word"
                    />
                  </a>
                </div>
                <svg
                  className="w-6 h-6 text-black cursor-pointer"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  onClick={() => setSidebarOpen(!isSidebarOpen)}
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M19.207 6.207a1 1 0 0 0-1.414-1.414L12 10.586 6.207 4.793a1 1 0 0 0-1.414 1.414L10.586 12l-5.793 5.793a1 1 0 1 0 1.414 1.414L12 13.414l5.793 5.793a1 1 0 0 0 1.414-1.414L13.414 12l5.793-5.793z"
                    fill="#000000"
                  />
                </svg>
              </div>
            </div>
          ) : (
            <a href={`${CONFIG.SALINA_URL}`}>
              <img
                src={Logo}
                alt="unified-salina-logo"
                className="mt-3 mb-1 h-10 w-10"
              />
            </a>
          )}

          {/* </ReloadLink> */}
          {/* <Link
                onClick={() => {
                  resetMainStore();
                  reset();
                  resetChatWithVideo();
                  resetChatroom();
                  resetFiles();
                  setIsVideoAttaching(false);
                  setVideoDetails(undefined);
                  setShowPdfViewer(false);
                  setActivePdfID(undefined);
                }}
              >
                <img
                  src={Logo}
                  alt="unified-salina-logo"
                  className="mt-3 mb-1 h-10 w-10"
                />
              </Link> */}

          <Sidebar isSidebarOpen={isSidebarOpen} />
        </div>

        <div className="flex flex-col w-full">
          {/* Header */}

          <nav
            className={cn(
              "select-none bg-white h-14 px-4 w-full flex items-center justify-between border-b border-borderColor-400"
              // (isInChatHomeRoute || isFilesRoute) &&
              //   'border-b border-borderColor-400',
              // isInEmbedAgentCustomizePage && 'bg-background-500',
            )}
          >
            {/* <Link
                    to={MAIN_ROUTES.HOME}
                    onClick={() => {
                      resetMainStore();
                      reset();
                      resetChatWithVideo();
                      resetChatroom();
                      resetFiles();
                      setIsVideoAttaching(false);
                      setVideoDetails(undefined);
                      setShowPdfViewer(false);
                      setActivePdfID(undefined);
                    }}
                  > */}
            {/* Hamburger Menu */}
            <div className="md:hidden flex cursor-pointer">
              <svg
                className="w-6 h-6 text-black"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                onClick={() => setSidebarOpen(!isSidebarOpen)}
              >
                <path
                  d="M4 18L20 18"
                  stroke="#000000"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M4 12L20 12"
                  stroke="#000000"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M4 6L20 6"
                  stroke="#000000"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <a
              href={`${CONFIG.SALINA_URL}`}
              className="hidden md:flex justify-center items-center cursor-pointer"
              // onContextMenu={(e) => {
              //   e.preventDefault(); // Prevent default right-click behavior
              //   window.open(
              //     MAIN_ROUTES.HOME,
              //     '_blank',
              //     'noopener,noreferrer',
              //   ); // Open link in a new tab
              // }}
            >
              <img
                src={LogoWord}
                onClick={() => {
                  window.location.href = `${CONFIG.SALINA_URL}`;
                  // if (window.location.origin.includes("ai-beta")) {
                  //   window.location.href = "https://ai-beta.salina.app/";
                  //   return;
                  // }
                  // window.location.href = "https://ai-staging.salina.app/";
                }}
                alt="unified-salina-logo-word"
              />
            </a>
            {/* </Link> */}
            <div className="flex items-center justify-end">
              <div className="flex items-center gap-2">
                {/* <Button
                  childClass="flex !gap-1 "
                  icon={<File className="h-4" />}
                  variant="outline"
                  className="bg-white py-1 px-4 h-8 font-semibold text-xs hover:bg-[#ecedef]"
                  size="sm"
                >
                  <span className="">{mainLang.newFileButton}</span>{' '}
                </Button> */}
                <Button
                  variant="secondary"
                  childClass="flex !gap-1"
                  className="py-1 px-4 h-8 font-semibold text-xs"
                  size="sm"
                  icon={<PlusIcon height={14} width={14} color="white" />}
                  onClick={() => {
                    window.location.href = `${CONFIG.SALINA_URL}`;
                    // navigate('asd');
                  }}
                >
                  New Chat
                </Button>
              </div>
              {/* <NavigationMenu className="bg-transparent hidden">
                <NavigationMenuList>
                  <NavigationMenuItem>
                    <NavigationMenuTrigger
                      hasChevron={false}
                      className="bg-transparent hover:bg-transparent focus:bg-transparent"
                      onPointerMove={(event) => event.preventDefault()}
                      // onPointerLeave={(event) => event.preventDefault()}
                    >
                      <ImageAvatar className="h-7 w-7 !border-0">
                        <AvatarImage
                          className="object-cover"
                          src={
                            user &&
                            user.profile_image &&
                            user.profile_image.includes("http")
                              ? user.profile_image
                              : `${CONFIG.API_URL}${user?.profile_image}` || ""
                          }
                          alt="user"
                          crossOrigin={""}
                        />
                        <AvatarFallback>
                          <ProfileAvatar className="w-7" />
                        </AvatarFallback>
                      </ImageAvatar>
                    </NavigationMenuTrigger>

                    <NavigationMenuContent
                      className="z-[50] relative"
                      onPointerEnter={(event) => event.preventDefault()}
                      // onPointerLeave={(event) => event.preventDefault()}
                    >
                      <ul className="grid w-[400px] p-4 pt-2 md:w-[170px]">
                        <p className="pl-2 hidden font-semibold mb-2 text-[.8rem]">
                          Account
                        </p>
                        {items.map((component) => (
                          <div key={component.key}>
                            <ListItem
                              key={component.key}
                              label={component.label}
                              onClick={component.onClick}
                              className={component.className}
                            />
                          </div>
                        ))}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu> */}
            </div>
          </nav>

          {/* Contents */}

          <div className={cn(`${defaultClass}`)}>
            {children}
            <Toaster />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainpageLayout;

