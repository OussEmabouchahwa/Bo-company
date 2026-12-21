import Image from "next/image";
import AutoVideo from "./AutoVideo";
import { cx } from "@/lib/utils";

/**
 * Shows a vertical reel or a screenshot at its real proportions, on a blurred copy of itself,
 * so nothing is cropped or stretched whatever the shape of the box.
 */
export default function MediaFrame({ kind, src, poster, className, sound = false, soundOn, soundOff, sizes = "50vw" }: { kind: "reel" | "shot"; src: string; poster?: string; className?: string; sound?: boolean; soundOn?: string; soundOff?: string; sizes?: string }) {
  const bg = kind === "reel" ? poster! : src;
  return (
    <div className={cx("relative h-full w-full overflow-hidden bg-black", className)}>
      <Image src={bg} alt="" fill sizes="25vw" className="scale-125 object-cover opacity-45 blur-2xl" aria-hidden />
      {kind === "reel" ? (
        <div className="absolute inset-y-[5%] start-1/2 aspect-[9/16] -translate-x-1/2 overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.6)] rtl:translate-x-1/2">
          <AutoVideo src={src} poster={poster} className="h-full w-full" sound={sound} soundOn={soundOn} soundOff={soundOff} />
        </div>
      ) : (
        <Image src={src} alt="" fill sizes={sizes} className="object-contain p-[4%]" />
      )}
    </div>
  );
}
