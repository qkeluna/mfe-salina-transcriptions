/* eslint-disable import/no-cycle */
import { ONBOARDING } from '@/lib/lang/onboardingLang';
import { useEffect, useRef } from 'react';
import { useOnboardingStore } from '@/zustand/stores/onBoardingStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui';

const Page2 = () => {
  const companyNameRef = useRef<HTMLInputElement | null>(null);
  const containerRolesRef = useRef<HTMLDivElement | null>(null);
  const addRoleRef = useRef<HTMLInputElement | null>(null);
  const addWorkRef = useRef<HTMLInputElement | null>(null);

  const {
    onBoardingValues,
    setOnboardingValues,
    roles,
    setRoles,
    work,
    setWork,
  } = useOnboardingStore();

  const scrollToBottom = () => {
    if (containerRolesRef.current) {
      const { scrollHeight, clientHeight } = containerRolesRef.current;

      const scrollBy = scrollHeight - clientHeight + 600;

      containerRolesRef.current.scrollTo({
        top: scrollBy,
        behavior: 'smooth',
      });
    }
  };

  const getCompanyNameValue = () => {
    if (companyNameRef.current) {
      const companyName = companyNameRef.current.value;
      setOnboardingValues({ companyName });
    }
  };

  const handleEnterKeyPress = (event: any) => {
    if (event.key === 'Enter') {
      if (addRoleRef.current) {
        const newRole = addRoleRef.current.value.trim();

        if (!newRole) return;

        const newRoleObject = {
          Title: newRole.replace(/\b\w/g, (match) => match.toUpperCase()),
          Id: newRole.toLocaleLowerCase(),
          value: newRole.toLocaleLowerCase(),
        };

        const allRoles = roles.map((role) => role.Id);

        if (allRoles.includes(newRoleObject.Id)) return;

        setOnboardingValues({
          role: newRoleObject.Id,
        });

        setRoles(newRoleObject);
      }
    }
  };

  const handleEnterKeyPressWork = (event: any) => {
    if (event.key === 'Enter') {
      if (addWorkRef.current) {
        const newWork = addWorkRef.current.value.trim();

        if (!newWork) return;

        const newWorkObject = {
          Title: newWork.replace(/\b\w/g, (match) => match.toUpperCase()),
          Id: newWork.toLocaleLowerCase(),
          value: newWork.toLocaleLowerCase(),
        };

        const allWork = work.map((works) => works.Id);

        if (allWork.includes(newWorkObject.Id)) return;

        setOnboardingValues({
          work: newWorkObject.Id,
        });

        setWork(newWorkObject);
      }
    }
  };

  useEffect(() => {
    if (addRoleRef.current && addRoleRef.current.value) {
      addRoleRef.current.value = '';
      scrollToBottom();
    }
  }, [roles]);

  return (
    <div>
      <h1 className="font-bold text-center text-2xl">
        {ONBOARDING.SecondPage.Heading}
      </h1>

      <p className="mt-6 text-center">{ONBOARDING.SecondPage.SubHeading}</p>

      <div className="mt-6 gap-4 flex flex-col">
        <div className="grid gap-2">
          <p className="font-medium text-sm">
            {ONBOARDING.SecondPage.CompanyName}
          </p>
          <Input
            ref={companyNameRef}
            className="bg-background-main border border-stroke-card shadow-sm w-full rounded-md py-1 px-2 focus-visible:outline-none placeholder:text-placeholder-main"
            type="text"
            placeholder="Enter your company name"
            name="companyName"
            id="companyName"
            value={onBoardingValues.companyName}
            onChange={getCompanyNameValue}
          />
          <p className="text-sm text-textPrimary-400">
            {ONBOARDING.SecondPage.OptionalInfo}
          </p>
        </div>

        <div className="gap-2">
          <p className="font-medium text-sm mb-2">
            {ONBOARDING.SecondPage.whatIsYourRole}
          </p>

          <div>
            <Select>
              <SelectTrigger className="w-full focus:ring-0 focus:outline-0 hover:bg-home-card duration-300 bg-background-main border border-stroke-card">
                <SelectValue placeholder="Individual Contributor" />
              </SelectTrigger>
              <SelectContent>
                <div className="h-[210px] scrollbar pb-1">
                  {roles.map((role) => (
                    <SelectItem
                      key={role.Id}
                      value={role.value}
                      id={`${role.Id}-button`}
                      onChange={() => setOnboardingValues({ role: role.Id })}
                    >
                      {role.Title}
                    </SelectItem>
                  ))}
                  <Input
                    ref={addRoleRef}
                    className="w-[99%] ml-1 border border-[#CBD5E1] rounded-md py-1 px-2 mt-2 focus-visible:outline-none"
                    placeholder="+ Add something else"
                    type="text"
                    id="inputRoleElement"
                    onKeyDown={handleEnterKeyPress}
                  />
                </div>
              </SelectContent>
            </Select>
            {/* {roles.map((option) => {
              return (
                <label
                  key={option.Id}
                  htmlFor={option.Id}
                  className={cn(
                    'relative capitalize border-[2px] border-[#CBD5E1] rounded-md cursor-pointer py-1 px-8 break-words',
                  )}
                >
                  <input
                    className="hidden"
                    type="radio"
                    name="role"
                    id={option.Id}
                    value={option.value}
                    onChange={() => setOnboardingValues({ role: option.Id })}
                  />
                  {option.Title}
                  <div
                    className={cn(
                      'overflow-hidden aspect-square w-[1rem] absolute top-[50%] left-0 translate-x-[50%] -translate-y-[50%] border border-red rounded-[.3rem] flex justify-center items-center',
                      onBoardingValues.role === option.Id &&
                        'bg-primary-500 border-primary-500 border-2',
                    )}
                  >
                    <CheckOutlined
                      className={cn(
                        'w-full invisible',
                        onBoardingValues.role === option.Id && 'visible',
                      )}
                      height={15}
                      width={15}
                      color="white"
                    />
                  </div>
                </label>
              );
            })} */}
          </div>
        </div>
        <div className="gap-2">
          <p className="font-medium text-sm mb-2">
            {ONBOARDING.SecondPage.WhatKindOfWork}
          </p>

          <div>
            <Select>
              <SelectTrigger className="w-full focus:ring-0 focus:outline-0 hover:bg-home-card duration-300 bg-background-main border border-stroke-card">
                <SelectValue placeholder="Marketing" />
              </SelectTrigger>
              <SelectContent>
                <div className="h-[210px] scrollbar pb-1">
                  {work.map((item) => {
                    return (
                      <SelectItem
                        key={item.Id}
                        value={item.value}
                        id={`${item.Id}-button`}
                        onChange={() => setOnboardingValues({ work: item.Id })}
                      >
                        {item.Title}
                      </SelectItem>
                    );
                  })}
                  <Input
                    ref={addWorkRef}
                    className="w-[99%] ml-1 border border-[#CBD5E1] rounded-md py-1 px-2 mt-2 focus-visible:outline-none"
                    placeholder="+ Add something else"
                    type="text"
                    id="inputWorkElement"
                    onKeyDown={handleEnterKeyPressWork}
                  />
                </div>
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className=" text-textPrimary-400 text-center">
          {ONBOARDING.SecondPage.BottomText}
        </p>
      </div>
    </div>
  );
};

export default Page2;
