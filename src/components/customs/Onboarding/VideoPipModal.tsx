const VideoPipModal = () => {
  return (
    <div className="flex w-full flex-col justify-center gap-6 px-2 pb-4 pt-8">
      <iframe
        className="h-[200px] w-full"
        src="https://www.youtube.com/embed/cS5hCD-CddY"
        title="YouTube video player"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
      <div className="flex flex-col gap-2">
        <p className="text-[1.25rem] font-medium">Watch this video!</p>
        <p className="text-text-paragraph">
          Video transcription and translation in minutes.
        </p>
      </div>
    </div>
  );
};

export default VideoPipModal;
