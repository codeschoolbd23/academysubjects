export default function SmartLoader({ text = "লোড হচ্ছে..." }) {
  return (
    <div className="mp-smart-loader-wrap flex flex-col items-center justify-center py-10 px-4 text-center">
      <div className="mp-smart-loader-ring relative flex h-14 w-14 items-center justify-center">
        <span className="mp-ring-outer absolute inset-0 rounded-full" />
        <span className="mp-ring-inner absolute inset-2 rounded-full" />
        <span className="mp-ring-core h-3 w-3 rounded-full" />
      </div>
      {text && (
        <div className="mp-smart-loader-text mt-3 text-xs font-black tracking-wider uppercase">
          {text}
        </div>
      )}
    </div>
  );
}