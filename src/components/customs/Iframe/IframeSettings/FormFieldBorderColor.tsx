/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { CheckOutlined } from '@/assets/icons';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';

const FormFieldBorderColor = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const themeColor = searchParams.get('fieldBorderColor');
  const handleSetTheme = (color: string) => {
    // console.log(color);
    setSearchParams(
      (prev) => {
        prev.set('fieldBorderColor', color);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium capitalize">
        {IframeSettingsLang.field.border.label}
      </p>
      <div className="flex items-center gap-1 flex-wrap">
        {IframeSettingsLang.Theme.options.map((option) => {
          return (
            <div
              key={`Iframe-theme-${option.id}`}
              className="aspect-square rounded-full relative w-[1.5rem] cursor-pointer"
              style={{
                backgroundColor: option.color,
              }}
              onClick={() => handleSetTheme(option.color)}
            >
              <p
                className={cn(
                  'invisible absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
                  themeColor === option.color && 'visible',
                )}
              >
                <CheckOutlined
                  color={themeColor === '#EBEAE9' ? 'black' : '#ffffff'}
                  height={25}
                  width={25}
                  className="text-black font-bold"
                />
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FormFieldBorderColor;
