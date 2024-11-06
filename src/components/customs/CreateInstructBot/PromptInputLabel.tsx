/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-return-assign */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable no-restricted-syntax */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/button-has-type */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/no-unstable-nested-components */
import { Button, Input, LabelInput } from '@/components/ui';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
// import Wrench2 from '@/assets/icons/Wrench2';
// import { ChevronRightIcon } from '@radix-ui/react-icons';
import AlignLeft from '@/assets/icons/AlignLeft';
import AlignJustify from '@/assets/icons/AlignJustify';
import MultipleChoice from '@/assets/icons/MultipleChoice';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import Plus from '@/assets/icons/Plus';
import { IoMdClose } from 'react-icons/io';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import { useSearchParams } from 'react-router-dom';
import { DeleteOutlined } from '@/assets/icons';
import { toast } from '@/components/ui/use-toast';
import { HiOutlineUpload } from 'react-icons/hi';
import { cn } from '@/lib/utils';
import { Flex } from '../Wrappers';
import FileUploadInput from './FileUploadInput';

interface Props {
  index: number;
}

const PromptInputLabel = ({ index }: Props) => {
  const [searchParams] = useSearchParams();
  const agentId = searchParams.get('agent');
  const { getAgents } = userAgentService();
  // const { fileAttachment, setFileAttachment } = useFileStore();

  const [selectedValue, setSelectedValue] = useState('shortAnswer');
  const [, setSelectedTools] = useState<string | null | undefined>(null);
  const [selectedOption, setSelectedOption] = useState(1);

  const { data: agents } = getAgents({
    initialPayload: {
      _id: agentId as string,
    },
    enabled: !!agentId,
  });

  const agentDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [agents]);

  // ZUSTAND GLOBAL STATE
  const {
    inputKey,
    inputValue,
    // inputTools,
    inputMode,

    options,
    setOptions,
    // setInputTools,
    onInputKeyChange,
    onInputValueChange,
    // onInputToolChange,
    onInputModeChange,
    removeKeyValuePair,
    isSubmitClicked,
    setIsOptionsClicked,
  } = useInstructBotStore();

  // Function to add an option for multiple choice input
  const addOption = () => {
    const currentOptions = options[index] || []; // Initialize to an empty array if options[index] is undefined
    const newOption = {
      id: currentOptions.length + 1,
      label: `Add user input option ${currentOptions.length + 1} (Required)`,
      value: '',
    };
    setOptions(index, [...currentOptions, newOption]);
  };

  // Function to remove an option from multiple choice input
  const removeOption = (idToRemove: number) => {
    const updatedOptions = options[index].filter(
      (option) => option.id !== idToRemove,
    );

    // Update the IDs of the remaining options
    const updatedOptionsWithNewIds = updatedOptions.map((option, index) => ({
      ...option,
      id: index + 1, // Update the ID based on the new index
      label: `Add user input option ${index + 1} (Required)`,
    }));

    setOptions(index, updatedOptionsWithNewIds);
  };

  // Function to handle input change for multiple choice input
  const handleInputChange = (event: any, optionId: number) => {
    const { value } = event.target;

    // Always update the input value
    const updatedOptions = options[index].map((option) =>
      option.id === optionId ? { ...option, value } : option,
    );
    setOptions(index, updatedOptions);

    const isSelected = String(selectedOption) === String(optionId);

    if (isSelected) {
      onInputValueChange(event, index, `parent-span-${index}`);
    }
  };

  // Function to handle removal of a span
  const handleRemoveSpan = (key: number) => {
    removeKeyValuePair(key);

    const parentSpan = document.getElementById(`parent-span-${key}`);
    if (parentSpan) {
      // Remove the gap before the user input
      const prevSibling = parentSpan.previousSibling;
      if (prevSibling && prevSibling.nodeType === Node.TEXT_NODE) {
        parentSpan.parentNode?.removeChild(prevSibling);
      }
    }
  };

  // useEffect(() => {
  //   const filesAttached: boolean[] = inputMode.map((_, index) =>
  //     isFileAttached(index),
  //   );
  //   // setInputFiles(filesAttached);
  // }, [inputMode]);

  const textareaRefs = useRef<any[]>([]);

  const autoResizeTextarea = (index: number) => {
    if (textareaRefs.current[index]) {
      const textarea = textareaRefs.current[index];
      textarea.style.height = '';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  const renderIcon = (value: string) => {
    switch (value) {
      case 'shortAnswer':
        return <AlignLeft className="w-4 h-4 mr-1 text-icon-main" />;
      case 'longAnswer':
        return <AlignJustify className="w-4 h-4 mr-1 text-icon-main" />;
      case 'multipleChoice':
        return <MultipleChoice className="w-4 h-4 mr-1 text-icon-main" />;
      case 'fileUpload':
        return <HiOutlineUpload size={16} className="mr-1 text-icon-main" />;
      default:
        return null;
    }
  };

  const renderInputComponent = (value: string) => {
    switch (value) {
      case 'fileUpload':
        return (
          <div className="grid grid-cols-1">
            <FileUploadInput index={index} />
          </div>
        );
      // case 'longAnswer':
      //   return (
      //     <>
      //       <Textarea
      //         id={`input-${index}`}
      //         className={cn(
      //           'w-[99%] ml-0.5 h-[150px] resize-none mb-1 bg-white scrollbar',
      //           inputValue[index]?.length === 0 &&
      //             isSubmitClicked &&
      //             'border border-red-500 focus-visible:ring-red-500',
      //         )}
      //         placeholder="Enter User Input"
      //         value={
      //           typeof inputValue[index] === 'string'
      //             ? (inputValue[index] as string)
      //             : ''
      //         }
      //         onChange={(event) =>
      //           onInputValueChange(event, index, `parent-span-${index}`)
      //         }
      //         onKeyDown={(event) => {
      //           const inputElement = event.target as HTMLInputElement;
      //           // Check if the pressed key is the spacebar and if the input is empty
      //           if (event.key === ' ' && !inputElement.value.trim()) {
      //             // Prevent the default behavior of the spacebar key
      //             event.preventDefault();
      //           }
      //         }}
      //       />
      //       {inputValue[index]?.length === 0 && isSubmitClicked && (
      //         <span className="text-xs text-red-500">
      //           This field is required
      //         </span>
      //       )}
      //     </>
      //   );
      case 'multipleChoice':
        return (
          <div className="w-full">
            <RadioGroup
              // value={String(selectedOption)}
              onValueChange={(value) => {
                setIsOptionsClicked(true);
                const selectedOption = options[index].find(
                  (option) => option.id === Number(value),
                );

                const selectedOptionValue = selectedOption
                  ? selectedOption.value
                  : '';

                const syntheticEvent = {
                  target: {
                    value: selectedOptionValue,
                  },
                } as React.ChangeEvent<HTMLInputElement>;

                setSelectedOption(Number(value));

                onInputValueChange(
                  syntheticEvent,
                  index,
                  `parent-span-${index}`,
                );
              }}
            >
              {options[index]?.map((option) => (
                <>
                  <div key={option.id} className="flex items-center w-full">
                    <RadioGroupItem value={String(option.id)} />
                    <div className="w-full mr-2">
                      <Input
                        id={`input-${index}`}
                        className="w-full px-2 py-2 text-sm border-none rounded-md shadow-none focus-visible:ring-transparent focus-visible:placeholder:text-secondary-500 focus-visible:placeholder:font-semibold placeholder:text-gray-600 "
                        placeholder={option.label}
                        value={option.value as string}
                        onChange={(event) =>
                          handleInputChange(event, option.id)
                        }
                        maxLength={90}
                        onKeyDown={(event) => {
                          const inputElement = event.target as HTMLInputElement;
                          // Check if the pressed key is the spacebar and if the input is empty
                          if (event.key === ' ' && !inputElement.value.trim()) {
                            // Prevent the default behavior of the spacebar key
                            event.preventDefault();
                          }
                        }}
                      />
                    </div>

                    {options[index].length > 1 && (
                      <Button
                        id="close-button-prompt"
                        variant="ghost"
                        className="p-1 focus:outline-none"
                        onClick={() => removeOption(option.id)}
                      >
                        <IoMdClose size={20} />
                      </Button>
                    )}
                  </div>
                  {!option.value.trim() && isSubmitClicked && (
                    <span className="-mt-3 text-xs text-red-500">
                      This field is required
                    </span>
                  )}
                </>
              ))}
              {/* {options[index]?.length === 1 && isSubmitClicked && (
                <span className="text-xs text-red-500">
                  Minimum of two options required.
                </span>
              )} */}
            </RadioGroup>
            <Button
              id="add-button-prompt"
              variant="outline"
              onClick={addOption}
              className="mt-3 text-black rounded-md"
            >
              <p className="flex items-center gap-2 text-xs font-semibold">
                <Plus color="black" className="w-4 h-4" />
                Add another choice
              </p>
            </Button>
          </div>
        );
      default:
        return (
          <>
            <Textarea
              ref={(el) => (textareaRefs.current[index] = el)}
              id={`input-${index}`}
              className={cn(
                'w-[99%] ml-0.5 mb-1 min-h-0 h-10 pr-2 resize-none overflow-y-hidden bg-background-main',
                inputValue[index]?.length === 0 &&
                  isSubmitClicked &&
                  'border border-red-500 focus-visible:ring-red-500',
              )}
              placeholder="Enter User Input"
              value={
                typeof inputValue[index] === 'string'
                  ? (inputValue[index] as string)
                  : ''
              }
              onChange={(event) => {
                onInputValueChange(event, index, `parent-span-${index}`);
                autoResizeTextarea(index);
              }}
              onKeyDown={(event) => {
                const inputElement = event.target as HTMLInputElement;
                // Check if the pressed key is the spacebar and if the input is empty
                if (event.key === ' ' && !inputElement.value.trim()) {
                  // Prevent the default behavior of the spacebar key
                  event.preventDefault();
                }
              }}
              // isAgent
              inputs={inputValue[index]?.length || 0}
            />
            {inputValue[index]?.length === 0 && isSubmitClicked && (
              <span className="text-xs text-red-500 ">
                This field is required
              </span>
            )}
          </>
        );
    }
  };

  useEffect(() => {
    if (
      agentDataMemo &&
      agentDataMemo.length > 0 &&
      agentDataMemo[0].prompt_variables &&
      agentDataMemo[0].prompt_variables.length > 0
    ) {
      setSelectedValue(
        agentDataMemo[0].prompt_variables[index]?.mode || 'shortAnswer',
      );
      setSelectedTools(agentDataMemo[0].prompt_variables[index]?.tools || null);
    }
  }, [agentDataMemo, index]);

  // useEffect(() => {
  //   if (!isReferenceLinkEmpty) {
  //     setInputTools([null]);
  //   }
  // }, [isReferenceLinkEmpty]);

  return (
    <div key={index} className="grid items-center w-full">
      <div className="flex items-center justify-between pl-1">
        <LabelInput
          id={`title-${index}`}
          placeholder={`${inputKey[index]?.length === 0 && isSubmitClicked ? 'Label is Required' : 'Insert Question or Instruction'}`}
          value={inputKey[index]}
          onChange={(event) => onInputKeyChange(event, index)}
          className={cn(
            'resize-none font-medium',
            inputKey[index]?.length === 0 &&
              isSubmitClicked &&
              'bg-primary-500/20 rounded-none placeholder:text-primary-500 pl-2',
          )}
          onKeyDown={(event) => {
            const inputElement = event.target as HTMLInputElement;
            // Check if the pressed key is the spacebar and if the input is empty
            if (event.key === ' ' && !inputElement.value.trim()) {
              // Prevent the default behavior of the spacebar key
              event.preventDefault();
            }
          }}
        />
        <div className="flex pb-1">
          {/* <Select
            // disabled={!isReferenceLinkEmpty}
            value={inputTools?.[index] || undefined}
            onValueChange={(value) => {
              const newSelectedTools = [...inputTools];

              // Update the value at the specific index
              newSelectedTools[index] = value;

              // Set all values to null if no tool is selected
              const updatedSelectedTools = newSelectedTools.map((tool, i) =>
                tool ? (i === index ? tool : null) : null,
              );

              // Update the input tools state with the new values
              setInputTools(updatedSelectedTools);
            }}
          >
            <SelectTrigger
              // disabled={!isReferenceLinkEmpty}
              className=" w-auto min-w-[120px] border-none shadow-none focus:ring-transparent"
            >
              <Wrench2 className="w-4 h-4 mr-1" />
              <SelectValue placeholder="Search">
                {inputTools?.[index] === 'any'
                  ? 'Web'
                  : inputTools && inputTools[index]
                    ? (inputTools[index]?.charAt(0)?.toUpperCase() ?? '') +
                      (inputTools[index]?.slice(1) ?? '')
                    : 'Search'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Web</SelectItem>
              <SelectItem value="reddit">Reddit</SelectItem>
              <SelectItem value="tiktok">Tiktok</SelectItem>
              <SelectItem value="youtube">Youtube</SelectItem>
              <SelectItem value="arxiv">Arxiv</SelectItem>
            </SelectContent>
          </Select> */}

          <Select
            value={inputMode[index]}
            onValueChange={(value) => {
              if (value === 'shortAnswer' && inputValue[index]?.length > 90) {
                toast({
                  variant: 'destructive',
                  title: 'Something went wrong',
                  description:
                    'Please shorten answer to 90 characters or less.',
                });
              } else {
                onInputModeChange(value, index);
                setSelectedValue(value);
              }
            }}
          >
            <SelectTrigger className="min-w-[160px] p-0 pl-2 gap-1 border-none shadow-none focus:ring-transparent">
              {renderIcon(selectedValue)}
              <SelectValue placeholder="Answer Field" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="shortAnswer">
                <Flex variant="centered" className="gap-1">
                  Answer Field
                </Flex>
              </SelectItem>
              {/* <SelectItem value="longAnswer">
                <Flex variant="centered" className="gap-1">
                  Long answer
                </Flex>
              </SelectItem> */}
              <SelectItem value="multipleChoice">
                <Flex variant="centered" className="gap-1">
                  Multiple Choice
                </Flex>
              </SelectItem>
              <SelectItem value="fileUpload">
                <Flex variant="centered" className="gap-1">
                  File upload
                </Flex>
              </SelectItem>
            </SelectContent>
          </Select>
          <Button
            id="delete-button-prompt"
            variant="ghost"
            className="px-1.5 py-0.5 ml-1"
            onClick={() => handleRemoveSpan(index)}
          >
            <DeleteOutlined className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {renderInputComponent(inputMode[index])}
      {/* {typeof inputValue[index] === 'string' &&
        inputValue[index].trim().length === 0 && (
          <span className="text-xs text-red-500">Input cannot be empty</span>
        )} */}
    </div>
  );
};

export default PromptInputLabel;
