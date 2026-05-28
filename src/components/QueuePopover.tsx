import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors 
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy 
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { cn } from '../lib/utils';

interface Track {
  id: string;
  src: string;
  alt: string;
  audio: string;
}

interface QueuePopoverProps {
  playlist: Track[];
  setPlaylist: React.Dispatch<React.SetStateAction<Track[]>>;
  activeIndex: number;
  onClose: () => void;
  swiper: any;
}

export const QueuePopover = ({ playlist, setPlaylist, activeIndex, onClose, swiper }: QueuePopoverProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (active && over && active.id !== over.id) {
      const oldIndex = playlist.findIndex((i) => i.id === active.id);
      const newIndex = playlist.findIndex((i) => i.id === over.id);
      
      const newPlaylist = arrayMove(playlist, oldIndex, newIndex);
      setPlaylist(newPlaylist);
        
      // Instruct swiper to shift. 
      // Doing this outside setPlaylist ensures React 18 batches the playlist update 
      // with the activeIndex update (triggered by swiper's onSlideChange),
      // preventing a 1-frame desync where the player sees the wrong track and restarts.
      if (swiper) {
          if (activeIndex === oldIndex) {
              swiper.slideToLoop(newIndex, 0);
          } else if (activeIndex > oldIndex && activeIndex <= newIndex) {
              swiper.slideToLoop(activeIndex - 1, 0);
          } else if (activeIndex < oldIndex && activeIndex >= newIndex) {
              swiper.slideToLoop(activeIndex + 1, 0);
          }
      }
    }
  };

  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll to active item when mounted
    if (activeRef.current) {
        activeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIndex]);

  const handleTrackClick = (index: number) => {
    if (swiper && index !== activeIndex) {
      swiper.slideToLoop(index);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0, filter: "blur(10px)" }}
      animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
      exit={{ opacity: 0, height: 0, filter: "blur(10px)" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="absolute top-16 left-0 w-80 max-h-[60vh] bg-white/70 dark:bg-black/70 backdrop-blur-2xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl overflow-hidden flex flex-col z-[100] origin-top"
    >
      <div className="p-4 border-b border-foreground/10 bg-background/30 backdrop-blur-md sticky top-0 z-10 flex justify-between items-center">
        <h3 className="font-bold text-lg tracking-tight">Up Next</h3>
        <span className="text-xs font-semibold px-2 py-1 bg-foreground/10 rounded-full">{playlist.length} tracks</span>
      </div>

      <div className="overflow-y-auto flex-grow p-2 space-y-1 scrollbar-hide">
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext 
            items={playlist.map(i => i.id)}
            strategy={verticalListSortingStrategy}
          >
            {playlist.map((track, index) => {
                const isPlaying = index === activeIndex;
                const isRecent = index < activeIndex;

                return (
                    <SortableQueueItem 
                        key={track.id} 
                        track={track} 
                        isPlaying={isPlaying} 
                        isRecent={isRecent}
                        onClick={() => handleTrackClick(index)}
                        ref={isPlaying ? activeRef : null}
                    />
                );
            })}
          </SortableContext>
        </DndContext>
      </div>
    </motion.div>
  );
};

const SortableQueueItem = React.forwardRef<HTMLDivElement, { track: Track, isPlaying: boolean, isRecent: boolean, onClick: () => void }>(
  ({ track, isPlaying, isRecent, onClick }, ref) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: track.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  const [title, artist] = track.alt.split(' by ');

  return (
    <div
      ref={(node) => {
        setNodeRef(node);
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      style={style}
      className={cn(
        "flex items-center gap-3 p-2 rounded-xl transition-colors hover:bg-foreground/5 cursor-pointer relative overflow-hidden group",
        isDragging && "opacity-50 shadow-xl bg-background",
        isPlaying && "bg-foreground/10 shadow-inner",
        isRecent && "opacity-40 hover:opacity-100"
      )}
      onClick={onClick}
    >
      {/* Drag Handle */}
      <button 
        className="cursor-grab active:cursor-grabbing p-1 opacity-50 hover:opacity-100 transition-opacity"
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical size={16} />
      </button>

      {/* Thumbnail */}
      <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 shadow-md">
        <img src={track.src} alt={track.alt} className="w-full h-full object-cover" />
        
        {/* Animated Waveform Overlay for playing song */}
        {isPlaying && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-0.5">
            {[1, 2, 3].map((bar) => (
              <motion.div
                key={bar}
                className="w-1 bg-white rounded-full"
                animate={{ height: ["20%", "80%", "20%"] }}
                transition={{
                  repeat: Infinity,
                  duration: 0.8,
                  ease: "easeInOut",
                  delay: bar * 0.15,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Track Info */}
      <div className="flex flex-col flex-grow min-w-0">
        <span className={cn(
          "text-sm font-semibold truncate",
          isPlaying ? "text-emerald-500 dark:text-emerald-400" : "text-foreground"
        )}>
          {title}
        </span>
        <span className="text-xs text-foreground/60 truncate font-medium">{artist}</span>
      </div>
    </div>
  );
});
