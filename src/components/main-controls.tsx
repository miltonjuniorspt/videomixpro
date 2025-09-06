'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause } from 'lucide-react';

interface MainControlsProps {
  isPlaying: boolean;
  onPlayPauseToggle: () => void;
}

export const MainControls: FC<MainControlsProps> = ({ isPlaying, onPlayPauseToggle }) => {
    return (
        <div className="flex items-center gap-4">
            <div className="flex items-center">
                <Button size="lg" onClick={onPlayPauseToggle} className="w-16 h-16 rounded-full text-2xl">
                    {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                </Button>
            </div>
        </div>
    );
};
