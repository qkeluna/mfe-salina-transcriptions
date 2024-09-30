import CircledClose from "@/assets/icons/CircledClose";

import { cn } from "@/lib/utils";
import BodyText from "../Typography/BodyText";
import Flex from "../Wrappers/Flex";
import { IVid } from "@/lib/types/ILinkUpload";
import { ellipseText } from "@/lib/ellipseText";
import { Progress } from "@/components/ui/progress";

interface Props {
  vidInfo: IVid;
  remove: (id: number) => void;
  isLoading?: boolean;
  progress?: number;
}

const SelectedVideo = ({ vidInfo, remove, isLoading, progress }: Props) => {
  return (
    <div className="w-full min-w-[530px] h-[110px] rounded-md mb-2 px-6 pt-6 pb-3 border border-[rgba(0, 0, 0, 0.15) relative flex flex-col justify-between ">
      <Flex variant="betweenCentered" className="gap-2">
        <div className="w-11/12">
          <a
            href={vidInfo.blobLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn("group", !vidInfo.blobLink && "pointer-events-none")}
          >
            <BodyText
              level={4}
              className="font-bold truncate w-full group-hover:underline"
            >
              {ellipseText(vidInfo.title, 50)}
              {/* {vidInfo.title} */}
            </BodyText>
          </a>
          <BodyText level={5}>
            {vidInfo.link ? vidInfo.link : vidInfo.duration}
          </BodyText>
        </div>
        <CircledClose
          className={cn(
            "w-4 cursor-pointer hover:fill-red-400 duration-300 transition-colors",
            isLoading && "pointer-events-none opacity-50"
          )}
          onClick={() => remove(vidInfo.id)}
        />
      </Flex>
      <div className="flex items-center justify-between gap-2">
        <Progress value={progress || 0} color="pink" />
        <span>{progress || 0}%</span>
      </div>
    </div>
  );
};

export default SelectedVideo;
