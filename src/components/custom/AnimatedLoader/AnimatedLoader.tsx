import { IconProps } from "@/lib/types/IconProps";
import { Icon } from "@iconify/react";

export const AnimatedLoader = ({
  color,
  className,
  height,
  width,
}: IconProps) => {
  return (
    <Icon
      icon="svg-spinners:ring-resize"
      color={color || "white"}
      height={height}
      width={width}
      className={className}
    />
  );
};
