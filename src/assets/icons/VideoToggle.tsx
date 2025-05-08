const VideoToggle = ({ className }: { className: string }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.3307 10C18.3307 6.87522 18.3307 5.31283 17.535 4.21756C17.278 3.86383 16.9669 3.55276 16.6131 3.29576C15.5179 2.5 13.9555 2.5 10.8307 2.5H9.16406C6.03929 2.5 4.4769 2.5 3.38162 3.29576C3.0279 3.55276 2.71682 3.86383 2.45982 4.21756C1.66406 5.31283 1.66406 6.87522 1.66406 10C1.66406 13.1247 1.66406 14.6872 2.45982 15.7824C2.71682 16.1362 3.0279 16.4472 3.38162 16.7042C4.4769 17.5 6.03929 17.5 9.16406 17.5H10.8307C13.9555 17.5 15.5179 17.5 16.6131 16.7042C16.9669 16.4472 17.278 16.1362 17.535 15.7824C18.3307 14.6872 18.3307 13.1247 18.3307 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12.0859 2.91602V17.0827"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M15.8359 5.83398H14.5859"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.8359 9.16602H14.5859"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66406 8.33398L7.68618 9.21498C8.11588 9.58532 8.33073 9.77057 8.33073 10.0007C8.33073 10.2307 8.11588 10.416 7.68618 10.7863L6.66406 11.6673"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default VideoToggle;
