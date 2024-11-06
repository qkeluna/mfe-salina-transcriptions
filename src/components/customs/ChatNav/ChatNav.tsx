import React from 'react';
import { useLocation } from 'react-router-dom';
import { Flex } from '../Wrappers';

interface INavRoutes {
  path: string;
  icon?: React.ReactNode;
  name: string;
  key?: string;
  disable?: boolean;
}

interface Props {
  navRoutes: INavRoutes[];
  containerBg?: string;
}

const ChatNav = ({ navRoutes, containerBg }: Props) => {
  const location = useLocation();
  const { pathname } = location;

  return (
    <Flex
      variant="centered"
      className={`gap-1 rounded-md ${
        containerBg || 'bg-gray-200'
      }  p-[0.3125rem] w-fit`}
    >
      {navRoutes?.map((route: INavRoutes) => {
        return (
          <a
            key={route.path}
            href={route.disable ? pathname : route.path}
            className={`${
              route.disable || route.path.includes(pathname)
                ? 'pointer-events-none'
                : 'pointer-events-auto'
            }`}
          >
            <Flex
              key={route.path}
              variant="betweenCentered"
              className={`gap-2 cursor-pointer  w-fit rounded-md ${
                pathname.includes(route.path) ||
                pathname.includes(route.key || '')
                  ? 'bg-white shadow-inner'
                  : 'hover:bg-white/40'
              } py-1.5 px-3`}
            >
              <Flex
                variant="centered"
                className="rounded-full bg-background-500 w-5 h-5"
              >
                {route.icon}
              </Flex>
              <span className="text-sm font-semibold text-[#0F172A]">
                {route.name}
              </span>
            </Flex>
          </a>
        );
      })}
    </Flex>
  );
};

export default ChatNav;
