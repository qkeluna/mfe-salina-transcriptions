import UnderMaintenance from '@/assets/undraw_server_down.svg';

const WidgetSettings = () => {
  return (
    <div className="flex justify-center">
      <div className="h-[29rem]">
        <div className="h-full w-full flex flex-col items-center justify-center">
          <img
            src={UnderMaintenance}
            alt="under-construction"
            className="w-max"
          />
          <span className="mt-6 font-bold text-[32px] leading-normal">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
};

export default WidgetSettings;
