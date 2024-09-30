import { ReactNode, createElement } from 'react';

interface Typography {
  children: ReactNode;
  level?: number;
  className?: string;
  font?: string;
}

const getLevelClasses = (level: number) => {
  switch (level) {
    case 2:
      return 'text-md lg:text-lg';
    case 3:
      return 'text-sm lg:text-md';
    case 4:
      return 'text-xs lg:text-sm';
    case 5:
      return 'text-xs';
    case 1:
    default:
      return 'text-lg lg:text-xl';
  }
};

const BodyText = ({
  children,
  level = 1,
  className,
  font = 'font-quicksand',
}: Typography) => {
  const classes = getLevelClasses(level);

  return createElement(
    'p',
    {
      className: `${classes} ${className} ${font}`,
    },
    children,
  );
};

export default BodyText;
