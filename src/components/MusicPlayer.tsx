"use client";

import { motion } from "framer-motion";
import React, { useEffect, useState, useRef } from "react";

const formatTime = (time: number) => {
  if (isNaN(time)) return "0:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const MusicToggleButton = ({
  audioSrc,
  isPlaying,
  setIsPlaying,
  onSongEnd
}: {
  audioSrc: string;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  onSongEnd: () => void;
}) => {
  const bars = 5;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentSrcRef = useRef<string | null>(null);
  const onSongEndRef = useRef(onSongEnd);

  useEffect(() => {
    onSongEndRef.current = onSongEnd;
  }, [onSongEnd]);

  const getRandomHeights = () => {
    return Array.from({ length: bars }, () => Math.random() * 0.8 + 0.2);
  };

  const [heights, setHeights] = useState(Array(bars).fill(0.1));
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Handle audio play/pause logic and progress
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(audioSrc);
      currentSrcRef.current = audioSrc;
      
      // Auto-skip handled by onended event instead of looping
      audioRef.current.addEventListener('ended', () => {
        onSongEndRef.current();
      });

      // Track progress
      audioRef.current.addEventListener("timeupdate", () => {
        if (audioRef.current) {
          const curr = audioRef.current.currentTime;
          const dur = audioRef.current.duration;
          setCurrentTime(curr);
          setDuration(dur);
          if (dur > 0) {
            setProgress((curr / dur) * 100);
          }
        }
      });
      
      // Get initial duration when loaded
      audioRef.current.addEventListener("loadedmetadata", () => {
          if (audioRef.current) {
              setDuration(audioRef.current.duration);
          }
      });
    } else {
      // Use ref to track src instead of audioRef.current.src which gets URL-encoded by the browser
      if (currentSrcRef.current !== audioSrc) {
        audioRef.current.src = audioSrc;
        currentSrcRef.current = audioSrc;
        setProgress(0);
        setCurrentTime(0);
      }
    }

    if (isPlaying) {
      audioRef.current.play().catch((e) => console.log("Audio play blocked", e));
    } else {
      audioRef.current.pause();
    }
  }, [audioSrc, isPlaying, onSongEnd]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Handle animations
  useEffect(() => {
    if (isPlaying) {
      const waveformIntervalId = setInterval(() => {
        setHeights(getRandomHeights());
      }, 100);

      return () => clearInterval(waveformIntervalId);
    }
    setHeights(Array(bars).fill(0.1));
  }, [isPlaying]);

  const handleClick = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || duration === 0) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - bounds.left;
    const percentage = x / bounds.width;
    const newTime = percentage * duration;
    
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(percentage * 100);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full px-8">
      
      {/* Liquid Glass Progress Bar Component */}
      <div className="flex items-center gap-4 w-full max-w-md bg-white/10 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl p-4 rounded-3xl">
          
        {/* Play Button */}
        <motion.div
            onClick={handleClick}
            key="audio"
            initial={{ padding: "14px 14px " }}
            whileHover={{ padding: "14px 14px " }}
            whileTap={{ padding: "14px 14px " }}
            transition={{ duration: 1, bounce: 0.6, type: "spring" }}
            className="bg-foreground text-background cursor-pointer rounded-full p-2 flex-shrink-0 flex items-center justify-center"
            title={isPlaying ? "Pause Music" : "Play Music"}
        >
            <motion.div
            initial={{ opacity: 0, filter: "blur(4px)" }}
            animate={{
                opacity: 1,
                filter: "blur(0px)",
            }}
            exit={{ opacity: 0, filter: "blur(4px)" }}
            transition={{ type: "spring", bounce: 0.35 }}
            className="flex h-[18px] w-full items-center justify-center gap-1.5 rounded-full"
            >
            {/* Waveform visualization */}
            {heights.map((height, index) => (
                <motion.div
                key={index}
                className="bg-background w-[2px] rounded-full"
                initial={{ height: 1 }}
                animate={{
                    height: Math.max(4, height * 18),
                }}
                transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 10,
                }}
                />
            ))}
            </motion.div>
        </motion.div>

        {/* Progress and Timer */}
        <div className="flex-grow flex flex-col gap-2">
            <div 
                className="w-full h-4 bg-foreground/10 dark:bg-black/40 rounded-full cursor-pointer relative flex items-center shadow-inner group"
                onClick={handleSeek}
                title="Seek"
            >
                <div
                className="h-full bg-black dark:bg-white rounded-full relative flex items-center justify-end"
                style={{ width: `${progress}%` }}
                >
                    {/* Spotify-style Circle Indicator */}
                    <div className="w-5 h-5 bg-white dark:bg-black rounded-full shadow-md absolute -right-2.5 border border-black/10 dark:border-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </div>
            </div>
            <div className="flex justify-between w-full text-xs font-medium text-foreground/70 tracking-wide px-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
            </div>
        </div>
      </div>
      
    </div>
  );
};
