import React, { useState, useEffect } from 'react';
import { Skiper48 } from './components/Skiper48';
import { ThemeToggleButton } from './components/ThemeToggle';
import { MusicToggleButton } from './components/MusicPlayer';
import { QueuePopover } from './components/QueuePopover';
import { ListMusic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const INITIAL_PLAYLIST = [
  { id: '1', src: "/covers/Cover of Au DD by PNL.jpg", alt: "Au DD by PNL", audio: "/audio/Au DD - PNL.mp3" },
  { id: '2', src: "/covers/Cover of BOP by DaBaby.jpg", alt: "BOP by DaBaby", audio: "/audio/BOP.mp3" },
  { id: '3', src: "/covers/Cover of Champagne Poetry by Drake.jpg", alt: "Champagne Poetry by Drake", audio: "/audio/Champagne Poetry - Drake.mp3" },
  { id: '4', src: "/covers/Cover of Il est où_ by L'Algérino.jpg", alt: "Il est où_ by L'Algérino", audio: "/audio/Il est où_ - L'Algérino.mp3" },
  { id: '5', src: "/covers/Cover of La Vida Es Fría by Jason Joshua.jpg", alt: "La Vida Es Fría by Jason Joshua", audio: "/audio/La Vida Es Fría - Jason Joshua.mp3" },
  { id: '6', src: "/covers/Cover of Milano by Soolking.jpg", alt: "Milano by Soolking", audio: "/audio/Milano - Soolking.mp3" },
  { id: '7', src: "/covers/Cover of Mississippi Queen by Mountain.jpg", alt: "Mississippi Queen by Mountain", audio: "/audio/Mountain - Mississippi Queen.mp3" },
  { id: '8', src: "/covers/Cover of Nights by Frank Ocean.jpg", alt: "Nights by Frank Ocean", audio: "/audio/Nights.mp3" },
  { id: '9', src: "/covers/Cover of Onizuka by PNL.jpg", alt: "Onizuka by PNL", audio: "/audio/Onizuka - PNL.mp3" },
  { id: '10', src: "/covers/Cover of P.Y.T. (Pretty Young Thing) by Michael Jackson.jpg", alt: "P.Y.T. (Pretty Young Thing) by Michael Jackson", audio: "/audio/P.Y.T. (Pretty Young Thing) - Michael Jackson.mp3" },
  { id: '11', src: "/covers/Cover of Shabang by Drake.jpg", alt: "Shabang by Drake", audio: "/audio/Shabang - Drake.mp3" },
  { id: '12', src: "/covers/Cover of Shoop by Salt-N-Pepa.jpg", alt: "Shoop by Salt-N-Pepa", audio: "/audio/Shoop - Salt-N-Pepa.mp3" },
  { id: '13', src: "/covers/Cover of Tití Me Preguntó by Bad Bunny.jpg", alt: "Tití Me Preguntó by Bad Bunny", audio: "/audio/Tití Me Preguntó - Bad Bunny.mp3" },
  { id: '14', src: "/covers/Cover of Without Me by Eminem.jpg", alt: "Without Me by Eminem", audio: "/audio/Without Me - Eminem.mp3" },
];

function App() {
  const [playlist, setPlaylist] = useState(INITIAL_PLAYLIST);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [swiper, setSwiper] = useState<any>(null);
  const [isQueueOpen, setIsQueueOpen] = useState(false);

  const handleSongEnd = () => {
    if (swiper) {
      swiper.slideNext();
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 overflow-hidden relative">
      
      {/* Top Bar Navigation */}
      <div className="absolute top-8 left-8 right-8 z-50 flex justify-between items-center pointer-events-none">
        
        {/* Queue Toggle Button */}
        <div className="pointer-events-auto relative">
          <button 
            onClick={() => setIsQueueOpen(!isQueueOpen)}
            className="bg-foreground/5 border border-foreground/10 p-3 rounded-full shadow-lg backdrop-blur-md hover:bg-foreground/10 transition-colors active:scale-95 flex items-center justify-center text-foreground"
            title="Queue"
          >
            <ListMusic size={24} />
          </button>
          
          <AnimatePresence>
            {isQueueOpen && (
              <QueuePopover 
                key="queue-popover"
                playlist={playlist}
                setPlaylist={setPlaylist}
                activeIndex={activeIndex}
                onClose={() => setIsQueueOpen(false)}
                swiper={swiper}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Theme Toggle Button */}
        <div className="pointer-events-auto">
          <ThemeToggleButton />
        </div>
      </div>

      {/* Player and Progress Bar */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center w-full max-w-lg">
        <MusicToggleButton 
          audioSrc={playlist[activeIndex]?.audio}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          onSongEnd={handleSongEnd}
        />
      </div>

      {/* Centered Carousel */}
      <div className="w-full flex items-center justify-center relative z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-foreground/5 blur-[120px] rounded-full pointer-events-none transition-colors duration-500"></div>
        <Skiper48 
          images={playlist}
          onSlideChange={(index) => setActiveIndex(index)}
          onSwiper={setSwiper}
        />
      </div>
    </div>
  );
}

export default App;
