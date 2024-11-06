/* eslint-disable import/no-cycle */
import { ONBOARDING } from '@/lib/lang/onboardingLang';

const Page6 = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">{ONBOARDING.SixthPage.Heading}</h1>
        <p className="mx-20 font-medium">{ONBOARDING.SixthPage.SubHeading}</p>
      </div>
      <div className="flex justify-center w-full">
        <iframe
          width="590"
          height="315"
          src="https://www.youtube.com/embed/cS5hCD-CddY"
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
      <p className="text-sm">{ONBOARDING.SixthPage.BodyText[1]}</p>
    </div>
  );
};

export default Page6;
