import { cn } from '@/lib/utils';

const Edit = ({ className }: { className?: string }) => {
  return (
    <svg
      className={cn('aspect-square w-[1.2rem]', className)}
      viewBox="0 0 14 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8.10337 2.17354C8.50081 1.74294 8.69953 1.52765 8.91068 1.40206C9.42017 1.09904 10.0476 1.08962 10.5656 1.37721C10.7803 1.4964 10.9851 1.70563 11.3947 2.12411C11.8044 2.54258 12.0092 2.75182 12.1259 2.97113C12.4074 3.5003 12.3982 4.14119 12.1016 4.66168C11.9786 4.87739 11.7679 5.08039 11.3464 5.48637L6.33105 10.3169C5.53227 11.0863 5.13286 11.471 4.6337 11.6659C4.13453 11.8609 3.58577 11.8466 2.48826 11.8179L2.33893 11.814C2.00482 11.8052 1.83775 11.8009 1.74064 11.6906C1.64353 11.5804 1.65679 11.4103 1.68331 11.0699L1.69771 10.8851C1.77234 9.92717 1.80965 9.44824 1.99671 9.01768C2.18376 8.58712 2.50643 8.23757 3.15176 7.53837L8.10337 2.17354Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M7.53125 2.23242L11.2646 5.96576"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M8.07031 11.834H12.337"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Edit;
