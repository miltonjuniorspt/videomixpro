'use client';

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Blend, RectangleHorizontal, Sparkles, ArrowRightLeft, ZoomIn, Focus, AppWindow, ChevronsRightLeft, FlipVertical, Moon, Signal, Star, Diamond, CircleDot, Clock, AppWindowMac, Rows, Pilcrow, RefreshCw, StickyNote, Type, Move3d, Box } from 'lucide-react';
import type { FC } from "react";


export type VideoTransitionType = 
    'blend' | 'wipe' | 'dissolve' | 'slide' | 'zoom' | 'tiktok' | 
    'iris' | 'box' | 'push' | 'flip' | 'fade-to-black' | 'glitch' |
    'star-wipe' | 'diamond-wipe' | 'circle-wipe' | 'clock-wipe' | 'checkerboard' |
    'venetian-blinds' | 'bow-tie' | 'barn-doors' | 'pixelate' | 'swirl' |
    'page-peel' | 'cube-rotate';

const TikTokIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 7.5V12a3 3 0 0 1-3 3h-1.5a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H21Z" />
        <path d="M12 15V7.5a3 3 0 0 1 3-3H18" />
        <path d="M3 15V7.5a3 3 0 0 1 3-3h1.5a3 3 0 0 1 3 3V12a3 3 0 0           1-3 3H3Z" />
    </svg>
);

interface VideoFxPopoverProps {
    videoTransition: VideoTransitionType;
    onVideoTransitionChange: (type: VideoTransitionType) => void;
}

export const VideoFxPopover: FC<VideoFxPopoverProps> = ({ videoTransition, onVideoTransitionChange }) => {
    const videoFxButtons: { type: VideoTransitionType; icon: React.ReactNode; label: string }[] = [
        { type: 'blend', icon: <Blend />, label: 'Blend' },
        { type: 'wipe', icon: <RectangleHorizontal />, label: 'Wipe' },
        { type: 'dissolve', icon: <Sparkles />, label: 'Dissolve' },
        { type: 'slide', icon: <ArrowRightLeft />, label: 'Slide' },
        { type: 'zoom', icon: <ZoomIn />, label: 'Zoom' },
        { type: 'tiktok', icon: <TikTokIcon />, label: 'TikTok' },
        { type: 'iris', icon: <Focus />, label: 'Iris' },
        { type: 'box', icon: <AppWindow />, label: 'Box' },
        { type: 'push', icon: <ChevronsRightLeft />, label: 'Push' },
        { type: 'flip', icon: <FlipVertical />, label: 'Flip' },
        { type: 'fade-to-black', icon: <Moon />, label: 'Fade to Black' },
        { type: 'glitch', icon: <Signal />, label: 'Glitch' },
        { type: 'star-wipe', icon: <Star />, label: 'Star Wipe' },
        { type: 'diamond-wipe', icon: <Diamond />, label: 'Diamond Wipe' },
        { type: 'circle-wipe', icon: <CircleDot />, label: 'Circle Wipe' },
        { type: 'clock-wipe', icon: <Clock />, label: 'Clock Wipe' },
        { type: 'checkerboard', icon: <AppWindowMac />, label: 'Checkerboard' },
        { type: 'venetian-blinds', icon: <Rows />, label: 'Venetian Blinds' },
        { type: 'bow-tie', icon: <Pilcrow />, label: 'Bow Tie' },
        { type: 'barn-doors', icon: <Box />, label: 'Barn Doors' },
        { type: 'pixelate', icon: <Signal />, label: 'Pixelate' },
        { type: 'swirl', icon: <RefreshCw />, label: 'Swirl' },
        { type: 'page-peel', icon: <StickyNote />, label: 'Page Peel' },
        { type: 'cube-rotate', icon: <Move3d />, label: 'Cube Rotate' },
    ];
    
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">VIDEO FX</Button>
            </PopoverTrigger>
            <PopoverContent className="w-96">
                <ScrollArea className="h-60">
                    <div className="grid grid-cols-8 gap-1 pr-4">
                        {videoFxButtons.map((fx) => (
                            <Button
                            key={fx.type}
                            variant={videoTransition === fx.type ? 'default' : 'outline'}
                            size="icon"
                            onClick={() => onVideoTransitionChange(fx.type)}
                            title={fx.label}
                            className="w-9 h-9"
                            >
                            {fx.icon}
                            </Button>
                        ))}
                    </div>
                </ScrollArea>
            </PopoverContent>
        </Popover>
    );
};
