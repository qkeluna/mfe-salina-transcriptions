import { Button } from '@/components/ui';
import { useRef, useState } from 'react';
import '@/styles/scrollbar.css';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { toast } from '@/components/ui/use-toast';

type CustomPreTagProps = {
  customPre: string | undefined;
  children: React.ReactNode;
};

const CustomPreTag = ({ customPre, children }: CustomPreTagProps) => {
  const preTagRef = useRef<HTMLDivElement>(null);
  const [copyStatus, setCopyStatus] = useState('Copy');

  const handleCopyText = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);

      setCopyStatus('Copied');

      setTimeout(() => setCopyStatus('Copy'), 3000);
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      toast({
        variant: 'destructive',
        title: 'Something went wrong',
        description: message || 'Unable to copy to clipboard',
      });
      // throw new Error(`Unable to copy to clipboard:' ${err}`);
    }
  };

  return (
    <div
      ref={preTagRef}
      className={`${customPre || 'bg-[#E7EFF5] p-4 scrollbar mb-10'}`}
    >
      <Button
        id="copy-button-custompretag"
        disabled={copyStatus === 'Copied'}
        variant="ghost"
        className="absolute right-0 top-0"
        onClick={() => {
          const codeText =
            preTagRef?.current?.textContent?.replace('Copy', '') || '';
          handleCopyText(codeText);
        }}
      >
        {copyStatus}
      </Button>
      {children}
    </div>
  );
};

export default CustomPreTag;
