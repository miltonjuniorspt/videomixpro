'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, Square, Radio } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MainControlsProps {
  isPlaying: boolean;
  onPlayPauseToggle: () => void;
  isRecording: boolean;
  onRecToggle: () => void;
}

export const MainControls: FC<MainControlsProps> = ({ isPlaying, onPlayPauseToggle, isRecording, onRecToggle }) => {
    return (
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
                <Button 
                    size="lg" 
                    variant="destructive"
                    className={cn(
                        "w-14 h-14 rounded-full text-2xl",
                        !isRecording && "bg-muted-foreground hover:bg-destructive/90"
                    )}
                    onClick={onRecToggle}
                    >
                    <Radio className="w-6 h-6" />
                </Button>
                <Button size="lg" onClick={onPlayPauseToggle} className="w-16 h-16 rounded-full text-2xl">
                    {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                </Button>
                <Button size="lg" variant="outline" className="w-12 h-12">
                    <Square className="w-6 h-6" />
                </Button>
            </div>
            <div className="font-mono tabular-nums text-sm text-muted-foreground">
                <span className="text-foreground">00:01:32</span> / 00:04:15
            </div>
        </div>
    );
};
