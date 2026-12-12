import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function MedhaPulseLoader({
  text = "তথ্য লোড হচ্ছে...",
  subtext = "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন",
  fullScreen = true,
}) {
  return (
    <div
      className={`${
        fullScreen ? "min-h-screen bg-transparent" : "bg-transparent py-14"
      } flex w-full flex-col items-center justify-center p-3 text-center select-none`}
    >
      <div className="w-full max-w-xs overflow-hidden rounded-2xl /95 backdrop-blur-md p-5 shadow-lg border-0 space-y-3 bg-transparent">
        {/* ????? #FC39CB ?????????? ??? */}
        <div className="mx-auto h-1 w-20 rounded-full " />

        {/* ???? MedhaPulse ???? (????? ????? ???? ? ??? ???? ????? ???? ?????) */}
        <div className="flex justify-center py-1 animate-pulse bg-transparent">
          <div className="rounded-2xl  px-4 py-2.5 shadow-sm">
            <MedhaPulseLogo size="md" />
          </div>
        </div>

        {/* ????? ?????? */}
        <div className="space-y-1 bg-transparent">
          <h3 className="text-sm font-bold  sm:text-base">
            {text}
          </h3>
          <p className="text-[11px] font-medium ">{subtext}</p>
        </div>

        {/* ????? ????????? ??? */}
        <div className="mx-auto h-1.5 w-4/5 overflow-hidden rounded-full bg-transparent">
          <div className="h-full w-2/3 animate-pulse rounded-full    " />
        </div>
      </div>
    </div>
  );
}