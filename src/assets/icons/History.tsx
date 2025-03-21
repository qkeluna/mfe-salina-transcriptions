import { cn } from '@/lib/utils';

const History = ({ className }: { className: string }) => {
  return (
    <svg
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('aspect-square w-[1rem]', className)}
      viewBox="0 0 17 17"
    >
      <path
        d="M8.99944 15.7502C12.7279 15.7502 15.7505 12.7276 15.7505 8.9991C15.7505 5.2706 12.7279 2.24805 8.99944 2.24805C5.97653 2.24805 3.4462 4.23481 2.58594 6.97379H4.2737"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 6.30273V9.00316L10.3502 10.3534"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.24219 9.00195C2.24219 9.22967 2.25245 9.45488 2.27253 9.67706M6.96793 15.753C6.73731 15.6771 6.51203 15.5886 6.29282 15.4882M3.05865 12.3775C2.92847 12.1266 2.81233 11.8666 2.71137 11.5985M4.15356 13.9346C4.35993 14.1569 4.58012 14.3651 4.81269 14.5575"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default History;
