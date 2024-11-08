import { IframeSettingsLang } from '@/lib/lang/iframeSettingsLang';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui';
import FormFieldBorderColor from './FormFieldBorderColor';

const FormFieldSettings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const formFieldStyle = searchParams.get('formFieldStyle');
  const formFieldThickness = searchParams.get('formFieldThickness');

  const extractor = (valueFromparams: string) => {
    let numericValueFromParams: string | undefined;
    let unitFromParams: string | undefined;

    if (valueFromparams !== null) {
      numericValueFromParams = valueFromparams.match(/\d+/)?.[0];
      unitFromParams = valueFromparams.match(/[a-zA-Z]+/)?.[0];
    }

    if (valueFromparams === 'px') {
      numericValueFromParams = '';
      unitFromParams = valueFromparams.match(/[a-zA-Z]+/)?.[0];
    }

    return {
      numericValueFromParams,
      unitFromParams,
    };
  };

  const {
    numericValueFromParams: formFieldThicknessNumericValue,
    // unitFromParams: heightUnitValue,
  } = extractor(formFieldThickness!);

  const handleSetFieldStyle = (style: string) => {
    setSearchParams(
      (prev) => {
        prev.set('formFieldStyle', style);
        return prev;
      },
      { replace: true },
    );
  };

  const handleSetFieldThickness = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    // *text if the value is not a number just return
    if (!/^(\d+)?$/.test(value)) {
      return;
    }
    setSearchParams(
      (prev) => {
        prev.set('formFieldThickness', `${value}px`);
        // prev.set('formFieldThickness', `${value}${widthUnitValue}`);
        return prev;
      },
      { replace: true },
    );
  };

  return (
    <>
      <div className="grid grid-cols-[15rem_1fr]">
        <p className="font-medium capitalize pt-3">
          {IframeSettingsLang.FormFieldStyle.label}
        </p>

        <div>
          <div className="flex gap-1">
            {IframeSettingsLang.FormFieldStyle.options.map((option) => {
              return (
                <label
                  key={option.Id}
                  htmlFor={option.Id}
                  className={cn(
                    'relative capitalize rounded-md cursor-pointer py-1 pl-6 pr-2  bg-red-500/0 break-words',
                    option.value === 'line' && 'w-[10rem]',
                  )}
                >
                  <input
                    className="hidden"
                    type="radio"
                    name="role"
                    id={option.Id}
                    value={option.value}
                    onChange={() => handleSetFieldStyle(option.value)}
                  />
                  <p
                    className={cn(
                      'px-1 py-1 ',
                      option.value === 'boxOutline' &&
                        'border-2 border-stroke-card rounded md bg-red-500/0',

                      option.value === 'line' &&
                        'border-2 border-transparent border-b-background-400 rounded md bg-red-500/0',
                    )}
                  >
                    {option.label}
                  </p>

                  <div
                    className={cn(
                      'overflow-hidden aspect-square w-[1.1rem] absolute top-[50%] left-0 translate-x-[0%] -translate-y-[50%] border border-red rounded-full flex justify-center items-center p-[.1rem]',
                      // onBoardingValues.role === option.Id &&
                      //   'bg-primary-500 border-primary-500 border-2',
                    )}
                  >
                    <div
                      className={cn(
                        'bg-red-500/0 aspect-square w-full rounded-full',
                        formFieldStyle === option.value && 'bg-black',
                      )}
                    />
                  </div>
                </label>
              );
            })}
          </div>
          <p className="mt-3 mb-1">Thickness</p>
          <div className="flex items-end gap-3">
            <Input
              className="w-[5rem] text-center"
              value={formFieldThicknessNumericValue!}
              onChange={handleSetFieldThickness}
            />
            Pixels
          </div>
        </div>
      </div>

      <FormFieldBorderColor />
    </>
  );
};

export default FormFieldSettings;
