import { useEffect, useRef } from "react";
import MedhaPulseLogo from "../../components/shared/MedhaPulseLogo";

export default function MedhaPulseLoader({
  text = "তথ্য লোড হচ্ছে...",
  subtext = "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন",
  fullScreen = true,
  isLoaded = true,
  onComplete = null,
}) {
  const barRef = useRef(null);
  const pctRef = useRef(null);
  const isLoadedRef = useRef(isLoaded);
  const onCompleteRef = useRef(onComplete);
  const doneRef = useRef(false);

  useEffect(() => {
    isLoadedRef.current = isLoaded;
  }, [isLoaded]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const routeKey = typeof window !== "undefined" ? window.location.pathname : "default";
    if (typeof window !== "undefined") {
      if (!window.__mpLoader || window.__mpLoader.key !== routeKey) {
        window.__mpLoader = { key: routeKey, pct: 0, lastTs: performance.now() };
      } else {
        window.__mpLoader.lastTs = performance.now();
      }
    }

    const state = typeof window !== "undefined" ? window.__mpLoader : { pct: 0, lastTs: performance.now() };
    let rafId = null;

    const step = (now) => {
      const dt = Math.min(50, Math.max(0, now - state.lastTs));
      state.lastTs = now;

      const targetMax = isLoadedRef.current ? 100 : 94;
      const speed = isLoadedRef.current ? 0.038 : state.pct < 65 ? 0.03 : 0.01;

      if (state.pct < targetMax) {
        state.pct = Math.min(targetMax, state.pct + dt * speed);
      }

      const rounded = Math.round(state.pct);
      if (barRef.current) {
        barRef.current.style.width = `${state.pct}%`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${rounded}%`;
      }

      if (rounded >= 100 && !doneRef.current) {
        doneRef.current = true;
        setTimeout(() => {
          if (typeof window !== "undefined") {
            window.__mpLoader = null;
          }
          if (typeof onCompleteRef.current === "function") {
            onCompleteRef.current();
          }
        }, 150);
        return;
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={`${
        fullScreen ? "min-h-screen" : "py-14"
      } flex w-full flex-col items-center justify-center p-3 text-center select-none`}
    >
      <style>{`
        @keyframes mpCardAuraSweep {
          0% {
            transform: translateX(-85%) skewX(-18deg);
            opacity: 0.75;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translateX(185%) skewX(-18deg);
            opacity: 0.75;
          }
        }

        @keyframes mpCardBorderAura {
          0% {
            box-shadow: -8px 4px 24px rgba(0, 0, 128, 0.25), 0 8px 24px rgba(214, 17, 208, 0.22);
            border-color: rgba(0, 0, 128, 0.35);
          }
          50% {
            box-shadow: 0 8px 30px rgba(214, 17, 208, 0.42), 0 0 18px rgba(56, 189, 248, 0.35);
            border-color: rgba(214, 17, 208, 0.55);
          }
          100% {
            box-shadow: 8px 4px 24px rgba(255, 69, 0, 0.28), 0 8px 24px rgba(214, 17, 208, 0.25);
            border-color: rgba(56, 189, 248, 0.5);
          }
        }
      `}</style>

      <div
        style={{ border: "1.5px solid rgba(0, 0, 128, 0.14)", borderRadius: "18px", boxShadow: "0 12px 30px -8px rgba(0, 0, 80, 0.14)" }}
        className="mp-loader-aura-card relative w-full max-w-xs overflow-hidden rounded-2xl bg-white/95 p-5 backdrop-blur-md space-y-3"
      >

        <div className="relative z-10 flex justify-center py-1 animate-pulse">
          <div className="rounded-2xl px-4 py-2">
            <MedhaPulseLogo size="md" />
          </div>
        </div>

        <div className="relative z-10 space-y-1">
          <h3 className="text-sm font-black text-[#000080] sm:text-base">
            {text}
          </h3>
          <p className="text-[11px] font-bold text-slate-600">{subtext}</p>
        </div>
        <div className="relative z-10 mx-auto h-[2px] w-4/5 overflow-hidden rounded-full bg-transparent">
          <div className="mp-loader-line-aura h-full w-20 rounded-full" />
        </div>

        <div className="relative z-10 mx-auto w-11/12 space-y-1.5 pt-1">
          <div className="flex justify-end">
            <span
              ref={pctRef}
              style={{
                background: "linear-gradient(135deg, #000080 0%, #d611d0 65%, #ff4500 100%)",
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
              }}
              className="rounded-full px-2.5 py-0.5 text-[11px] font-black tabular-nums shadow-sm"
            >
              0%
            </span>
          </div>
          <div
            style={{ backgroundColor: "rgba(0, 0, 128, 0.12)" }}
            className="h-2.5 w-full overflow-hidden rounded-full"
          >
            <div
              ref={barRef}
              style={{
                width: "0%",
                background: "linear-gradient(90deg, #000080 0%, #d611d0 55%, #ff4500 100%)",
              }}
              className="h-full rounded-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
