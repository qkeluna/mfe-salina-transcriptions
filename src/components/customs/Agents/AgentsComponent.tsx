/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';

interface Props {
  heading: string;
  subHeading: string;
  icon: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const AgentsComponent = ({
  heading,
  subHeading,
  icon,
  onClick,
  className,
}: Props) => {
  return (
    <div
      className={`w-full bg-[#F8FAFC] rounded-md p-4 cursor-pointer select-none hover:bg-slate-200 ${className}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-start gap-4 px-4">
        {icon}
        <div className="flex flex-col items-start justify-evenly">
          <Heading level={6} className="font-semibold text-[#0F172A]">
            {heading}
          </Heading>
          <SubHeading level={4}>{subHeading}</SubHeading>
        </div>
      </div>
    </div>
  );
};

export default AgentsComponent;
