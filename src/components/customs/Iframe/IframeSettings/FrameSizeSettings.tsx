import { Input } from '@/components/ui';
import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';

const FrameSizeSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const frameHeightFromParams = searchParams.get('frameHeight');
  const frameWidthFromParams = searchParams.get('frameWidth');

  const extractor = (valueFromparams: string) => {
    let numericValueFromParams: string | undefined;
    let unitFromParams: string | undefined;

    if (valueFromparams !== null) {
      numericValueFromParams = valueFromparams.match(/\d+/)?.[0];
      unitFromParams = valueFromparams.match(/[a-zA-Z]+/)?.[0];
    }

    if (valueFromparams === 'px' || valueFromparams === 'percent') {
      numericValueFromParams = '';
      unitFromParams = valueFromparams.match(/[a-zA-Z]+/)?.[0];
    }

    return {
      numericValueFromParams,
      unitFromParams,
    };
  };

  const {
    numericValueFromParams: heightNumericValue,
    unitFromParams: heightUnitValue,
  } = extractor(frameHeightFromParams!);

  const {
    numericValueFromParams: widthNumericValue,
    unitFromParams: widthUnitValue,
  } = extractor(frameWidthFromParams!);

  const handleSetFrameWidth = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    // *text if the value is not a number just return
    if (!/^\d*$/.test(value)) {
      return;
    }

    setSearchParams(
      (prev) => {
        prev.set('frameWidth', `${value}${widthUnitValue}`);
        return prev;
      },
      { replace: true },
    );
  };

  const handleSetWidthUnit = (unit: string) => {
    const unitValue = unit.toLocaleLowerCase();

    setSearchParams(
      (prev) => {
        prev.set('frameWidth', `${widthNumericValue}${unitValue}`);
        return prev;
      },
      { replace: true },
    );
  };

  const handleSetFrameHeight = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    // *text if the value is not a number just return
    if (!/^\d*$/.test(value)) {
      return;
    }

    setSearchParams(
      (prev) => {
        prev.set('frameHeight', `${value}${heightUnitValue}`);
        return prev;
      },
      { replace: true },
    );
  };

  const handleSetHeightUnit = (unit: string) => {
    const unitValue = unit.toLocaleLowerCase();

    setSearchParams(
      (prev) => {
        prev.set('frameHeight', `${heightNumericValue}${unitValue}`);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <div className="grid grid-cols-[15rem_1fr]">
      <p className="font-medium">Frame Size</p>

      <div className="flex gap-4">
        <div>
          <p className="font-meduim">
            {IframeSettingsLang.Frame.size.width.label}
          </p>

          <div className="flex gap-1">
            {IframeSettingsLang.Frame.size.width.options.map((option) => {
              return (
                <label
                  key={`frame-width-key-${option.Id}`}
                  htmlFor={`html-for-frame-height-${option.Id}`}
                  className={cn(
                    'relative rounded-md cursor-pointer py-1 pr-4 pl-5 break-words bg-red-500/0 flex justify-center items-center',
                  )}
                >
                  <input
                    className="hidden"
                    type="radio"
                    name="role"
                    id={`html-for-frame-height-${option.Id}`}
                    value={option.value}
                    onChange={() => handleSetWidthUnit(option.value)}
                  />
                  {option.label}

                  <div
                    className={cn(
                      'overflow-hidden aspect-square w-[1.1rem] absolute top-[50%] left-0 translate-x-[0%] -translate-y-[50%] border border-red rounded-full flex justify-center items-center p-[.1rem]',
                      // onBoardingValues.role === option.Id &&
                      //   'bg-primary-500 border-primary-500 border-2',
                    )}
                  >
                    <div
                      className={cn(
                        'bg-red-500/0 invisible aspect-square w-full rounded-full',
                        widthUnitValue === option.value && 'bg-black visible',
                      )}
                    />
                  </div>
                </label>
              );
            })}
          </div>

          <Input
            className="w-[5rem] text-center"
            value={widthNumericValue!}
            onChange={handleSetFrameWidth}
          />
        </div>

        <div>
          <p className="font-meduim">
            {IframeSettingsLang.Frame.size.height.label}
          </p>

          <div className="flex gap-1">
            {IframeSettingsLang.Frame.size.height.options.map((option) => {
              return (
                <label
                  key={`frame-hieght-unit-${option.Id}`}
                  htmlFor={`html-for-height-unit-${option.Id}`}
                  className={cn(
                    'relative rounded-md cursor-pointer py-1 pl-5 pr-3 break-words bg-red-500/0 flex justify-center items-center',
                  )}
                >
                  <input
                    className="hidden"
                    type="radio"
                    name="role"
                    id={`html-for-height-unit-${option.Id}`}
                    value={option.label}
                    onChange={() => handleSetHeightUnit(option.value)}
                  />
                  {option.label}

                  <div
                    className={cn(
                      'overflow-hidden aspect-square w-[1.1rem] absolute top-[50%] left-0 translate-x-[0%] -translate-y-[50%] border border-red rounded-full flex justify-center items-center p-[.1rem]',
                      // onBoardingValues.role === option.Id &&
                      //   'bg-primary-500 border-primary-500 border-2',
                    )}
                  >
                    <div
                      className={cn(
                        'bg-red-500/0 invisible aspect-square w-full rounded-full',
                        heightUnitValue === option.value.toLocaleLowerCase() &&
                          'visible bg-black',
                      )}
                    />
                  </div>
                </label>
              );
            })}
          </div>

          <Input
            disabled={heightUnitValue === 'auto'}
            className="w-[5rem] text-center"
            value={heightNumericValue!}
            onChange={handleSetFrameHeight}
          />
        </div>
      </div>
    </div>
  );
};

export default FrameSizeSettings;
