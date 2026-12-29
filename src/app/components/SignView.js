"use client";

import Image from "next/image";
import Link from "next/link";
import {FULL_FULL_WIDTH, FULL_NO_IMAGE, FULL_NO_TEXT, FULL_YOUTUBE, HALF_YOUTUBE,} from "@/app/components/views";
import {YouTubeEmbed} from "@/components/YouTubeEmbed";
import {signToneClass} from "@/utils/signTone";

function Thumbnail({sign, className = ""}) {
  if (!sign?.thumbnailFile?.local_path) {
    return <span className="self-center">No image available</span>;
  }

  return (
    <Image
      src={sign.thumbnailFile.local_path}
      alt={sign.name}
      width={250}
      height={250}
      className={`figure ${className}`}
    />
  );
}

export default function SignView({sign, view}) {
  const panel = `panel on-tone ${signToneClass(sign)}`;

  // The padding around the video is what stays clickable as a link to the sign.
  if (view === FULL_YOUTUBE || view === HALF_YOUTUBE) {
    return (
      <Link href={`/${sign.slug}`} className="sign-link">
        <div className={`${panel} p-4`}>
          <YouTubeEmbed url={sign?.youtube_url} title={`YouTube ${sign?.name}`}/>
        </div>
      </Link>
    );
  }

  if (view === FULL_NO_IMAGE) {
    return (
      <Link href={`/${sign.slug}`} className="sign-link">
        <div className={`${panel} px-5 py-3`}>
          <h2 className="text-xl">{sign.name}</h2>
        </div>
      </Link>
    );
  }

  if (view === FULL_NO_TEXT) {
    return (
      <Link href={`/${sign.slug}`} className="sign-link">
        <div className={`${panel} flex min-h-64 items-end justify-center pt-6`}>
          <Thumbnail sign={sign}/>
        </div>
      </Link>
    );
  }

  if (view === FULL_FULL_WIDTH) {
    return (
      <Link href={`/${sign.slug}`} className="sign-link">
        <div className={`${panel} grid items-end pt-6 sm:grid-cols-[2fr_3fr]`}>
          <h2 className="px-6 pb-4 text-3xl sm:self-center sm:px-8 sm:pb-6 sm:text-4xl">{sign.name}</h2>
          <div className="flex min-h-56 items-end justify-center overflow-hidden">
            {sign?.imageFile?.local_path && sign?.thumbnailFile?.local_path ? (
              <Image
                src={sign.imageFile.local_path}
                alt={sign.name}
                width={700}
                height={420}
                className="figure w-full max-w-[36rem]"
              />
            ) : (
              <Thumbnail sign={sign}/>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/${sign.slug}`} className="sign-link">
      <div className={`${panel} flex aspect-square items-end justify-center`}>
        <Thumbnail sign={sign} className="w-full max-w-[16rem]"/>
      </div>
      <h2 className="mt-3 text-lg leading-tight">{sign.name}</h2>
    </Link>
  );
}
