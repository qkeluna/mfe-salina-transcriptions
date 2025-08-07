import { toast } from '@/components/ui/use-toast';
import { toastLang } from '../lang/toastLang';
import { getCleanInnerText } from './stringHelpers';

/**
 * Fallback function to copy HTML content to the clipboard.
 * Creates a temporary textarea element, selects its content,
 * and executes the copy command.
 *
 * @param {string} documentHtml - The HTML content to copy.
 * @param {string} [desc] - Optional description for the toast notification.
 */
const handleFallbackCopy = (documentHtml: string, desc?: string) => {
  const dummyElement = document.createElement('textarea');
  dummyElement.innerHTML = documentHtml;
  document.body.appendChild(dummyElement);
  dummyElement.select();
  document.execCommand('copy');
  document.body.removeChild(dummyElement);
  toast({
    variant: 'success',
    title: toastLang.success,
    description: desc || 'Message copied!',
  });
};

/**
 * Copies a text string to the clipboard and shows a toast notification.
 * Uses the Clipboard API if available; otherwise, falls back to a
 * temporary textarea method.
 *
 * @param {string} textString - The text string to copy.
 * @param {string} [desc] - Optional description for the toast notification.
 */
export const copyText = (textString: string, desc?: string) => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textString);
    toast({
      variant: 'success',
      title: toastLang.success,
      description: desc || 'Message copied!',
    });
  } else {
    handleFallbackCopy(textString);
  }
};

export const copyCleanInnerText = (
  parentRef: React.RefObject<HTMLDivElement>,
) => {
  const { content, status } = getCleanInnerText(parentRef);

  if (!status) {
    toast({
      variant: 'destructive',
      title: toastLang.error,
      description:
        'Something went wrong while copying the text. Please try again.',
      duration: 3000,
    });
    return '';
  }

  toast({
    variant: 'success',
    title: toastLang.success,
    description: 'Message copied!',
    duration: 3000,
  });

  return content;
};
