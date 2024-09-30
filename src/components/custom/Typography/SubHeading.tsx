import { ReactNode, createElement } from 'react';

interface Typography {
  children: ReactNode;
  level?: number;
  className?: string;
}

const getLevelClasses = (level: number) => {
  switch (level) {
    case 2:
      return 'text-lg lg:text-xl';
    case 3:
      return 'text-md lg:text-lg';
    case 4:
      return 'text-sm lg:text-md';
    case 5:
      return 'text-xs lg:text-sm';
    case 6:
      return 'text-xs';
    case 1:
    default:
      return 'text-base';
  }
};

const SubHeading = ({ children, level = 1, className }: Typography) => {
  const spanTag = `span`;
  const classes = getLevelClasses(level);

  return createElement(
    spanTag,
    {
      className: `${classes} ${className}`,
    },
    children,
  );
};

export default SubHeading;
