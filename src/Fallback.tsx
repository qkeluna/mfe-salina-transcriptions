import BeatLoader from 'react-spinners/BeatLoader';
import Flex from '@/components/customs/Wrappers/Flex';

const Fallback = () => {
  const loaderColor = '#27286D';

  return (
    <Flex variant="centered" className="h-screen w-full">
      <BeatLoader
        color={loaderColor}
        size={25}
        aria-label="Loading Spinner"
        data-testid="loader"
      />
    </Flex>
  );
};

export default Fallback;
