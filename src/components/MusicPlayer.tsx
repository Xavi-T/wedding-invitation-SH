"use client";

import { useEffect, useRef, useState } from "react";
import { Disc3, Music2, VolumeX } from "lucide-react";

interface MusicPlayerProps {
  audioTrack: string | null;
  shouldAutoPlay: boolean;
}

export function MusicPlayer({ audioTrack, shouldAutoPlay }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!audioTrack || !shouldAutoPlay) return;
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.45;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        setIsPlaying(false);
      });
  }, [audioTrack, shouldAutoPlay]);

  const toggleMusic = () => {
    if (!audioTrack) return;
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.volume = 0.45;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  return (
    <div className="safe-top-control fixed right-3.5 z-40 sm:top-auto sm:right-6 sm:bottom-6">
      {audioTrack && <audio ref={audioRef} src={audioTrack} loop preload="none" />}

      <button
        type="button"
        onClick={toggleMusic}
        disabled={!audioTrack}
        title={
          audioTrack
            ? isPlaying
              ? "Tạm dừng nhạc nền"
              : "Phát nhạc nền"
            : "Thêm file .mp3 vào public/audio/ để bật nhạc nền"
        }
        aria-label={isPlaying ? "Tạm dừng nhạc nền" : "Phát nhạc nền"}
        className={`glass-card flex items-center gap-2 rounded-full px-3 py-2.5 text-xs font-medium shadow-lg transition ${
          audioTrack
            ? "cursor-pointer text-rose-deep hover:scale-105"
            : "cursor-default text-ink-muted opacity-75"
        }`}
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full bg-blush-deep text-rose-deep ${
            isPlaying ? "animate-vinyl" : ""
          }`}
        >
          {audioTrack ? (
            isPlaying ? (
              <Disc3 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )
          ) : (
            <Music2 className="h-4 w-4" />
          )}
        </span>

        {isPlaying ? (
          <span className="flex h-3.5 items-end gap-0.5 pr-1">
            <span className="eq-bar-1 h-full w-0.5 origin-bottom rounded-full bg-rose-deep" />
            <span className="eq-bar-2 h-full w-0.5 origin-bottom rounded-full bg-rose-main" />
            <span className="eq-bar-3 h-full w-0.5 origin-bottom rounded-full bg-sage-main" />
          </span>
        ) : (
          <span className="hidden pr-1 sm:inline">
            {audioTrack ? "Nhạc nền" : "Chưa có nhạc"}
          </span>
        )}
      </button>
    </div>
  );
}
