import { LogoMark } from "@/components/layout/LogoMark";

const USER = "max-w-[82%] self-end rounded-[14px] rounded-br-[5px] bg-gradient-to-r from-[#3558d4] to-[#6240e6] px-3 py-2 text-white";
const BOT = "col-start-1 row-start-1 max-w-[86%] self-start rounded-[14px] rounded-bl-[5px] border border-[#ebe7fb] bg-[#f5f3ff] px-3 py-2 text-[#0d0a2c]";
const SOURCE = "mt-1 block text-[11.5px] text-[#6b6890]";

/**
 * A small chat window that plays a sample conversation on a loop (CSS only, globals.css
 * `landing-chat-*`): two questions, each answered after Manova "types". Sample content, not real data.
 * With Reduce motion: the finished conversation, still.
 */
export function ChatPreview() {
  return (
    <figure className="w-full rounded-[22px] border border-[#e6e3f5] bg-white/90 px-4 py-3.5 shadow-[0_30px_60px_-28px_rgba(40,30,120,0.45)] backdrop-blur">
      {/* Status sits next to the name: the brain covers the top-right corner */}
      <figcaption className="flex items-center gap-2.5 border-b border-[#eeecf8] pb-3">
        <LogoMark size="sm" />
        <span className="text-[15px] font-bold text-[#0d0a2c]">Manova AI</span>
        <span className="flex items-center gap-1.5 text-xs text-[#545172]">
          <span className="h-[7px] w-[7px] rounded-full bg-green-500" aria-hidden="true" />
          Answers from your notes
        </span>
      </figcaption>

      <div className="mt-3 flex flex-col gap-2 text-[13px] leading-[1.45]">
        <p className={`landing-chat-q1 ${USER}`}>What did I plan for the trip?</p>
        <div className="grid">
          <Typing step={1} />
          <p className={`landing-chat-a1 ${BOT}`}>
            Goa, 12–15 March: book flights by Friday, pack light, and plan a beach day with the family.
            <span className={SOURCE}>From &ldquo;Trip plan&rdquo;</span>
          </p>
        </div>

        <p className={`landing-chat-q2 ${USER}`}>Which goals are due this week?</p>
        <div className="grid">
          <Typing step={2} />
          <p className={`landing-chat-a2 ${BOT}`}>
            Two: run 5k on Saturday, and finish book 3 of 12 for your reading goal.
            <span className={SOURCE}>From &ldquo;Goals&rdquo;</span>
          </p>
        </div>
      </div>
    </figure>
  );
}

/** Three bouncing dots; they sit in the answer's spot and give way to it. */
function Typing({ step }: { step: 1 | 2 }) {
  return (
    <p
      aria-hidden="true"
      className={`landing-chat-t${step} col-start-1 row-start-1 flex h-9 w-16 items-center justify-center gap-1 self-start rounded-[14px] rounded-bl-[5px] border border-[#ebe7fb] bg-[#f5f3ff]`}
    >
      <span className="landing-chat-dot h-1.5 w-1.5 rounded-full bg-[#6240e6]" />
      <span className="landing-chat-dot h-1.5 w-1.5 rounded-full bg-[#6240e6] [animation-delay:0.15s]" />
      <span className="landing-chat-dot h-1.5 w-1.5 rounded-full bg-[#6240e6] [animation-delay:0.3s]" />
    </p>
  );
}
