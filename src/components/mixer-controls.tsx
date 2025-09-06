'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { GitMerge, Blend, RectangleHorizontal, Sparkles, ArrowRightLeft, ZoomIn, Focus, AppWindow, ChevronsRightLeft, FlipVertical, Moon, Signal, Star, Diamond, CircleDot, Clock, AppWindowMac, Rows, Pilcrow, RefreshCw, StickyNote, Type, Move3d, Box } from 'lucide-react';
import { AutomatedMixingDialog } from './automated-mixing-dialog';
import { AutomatedBpmDialog } from './automated-bpm-dialog';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import type { TextFxState } from './text-overlay';
import { TextFxControls } from './text-fx-controls';
import { Card } from './ui/card';
import { ResizableLayout } from './resizable-layout';
import { ScrollArea } from './ui/scroll-area';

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

interface MixerControlsProps {
  bpm: number;
  onBpmChange: (value: number) => void;
  masterTempo: boolean;
  onMasterTempoChange: (value: boolean) => void;
  crossfader: number;
  onCrossfaderChange: (value: number) => void;
  onSyncBpm: () => void;
  videoTransition: VideoTransitionType;
  onVideoTransitionChange: (type: VideoTransitionType) => void;
  cinemaMode: boolean;
  onCinemaModeChange: (value: boolean) => void;
  textFxState: TextFxState;
  onTextFxChange: (state: TextFxState) => void;
}

export const MixerControls: FC<MixerControlsProps> = ({ 
    bpm, 
    onBpmChange,
    masterTempo, 
    onMasterTempoChange, 
    crossfader, 
    onCrossfaderChange,
    onSyncBpm,
    videoTransition,
    onVideoTransitionChange,
    cinemaMode,
    onCinemaModeChange,
    textFxState,
    onTextFxChange
}) => {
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

    const panels = [
        {
          id: 'video-fx',
          content: (
            <Card className="p-3 bg-card/50 h-full flex flex-col">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">VIDEO FX</Label>
              <ScrollArea className="flex-grow mt-2">
                <div className="grid grid-cols-6 gap-1 pr-4">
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
            </Card>
          ),
        },
        {
          id: 'text-fx',
          content: (
            <Card className="p-3 bg-card/50 h-full flex flex-col">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">TEXT FX</Label>
              <ScrollArea className="flex-grow mt-2">
                <div className="pr-4">
                    <TextFxControls state={textFxState} onStateChange={onTextFxChange} />
                </div>
              </ScrollArea>
            </Card>
          ),
        },
      ];

    return (
        <div className="flex flex-col gap-4 w-full items-center">
            <div className="flex gap-6 items-center w-full">
                <div className="flex flex-col items-center gap-1">
                    <Input 
                      type="number"
                      value={bpm.toFixed(2)}
                      onChange={(e) => onBpmChange(parseFloat(e.target.value))}
                      className="w-36 text-5xl font-bold font-mono tracking-tighter text-primary bg-transparent border-none text-center h-auto p-0"
                    />
                    <div className="text-sm font-semibold text-muted-foreground">BPM</div>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <Switch id="master-tempo" checked={masterTempo} onCheckedChange={onMasterTempoChange} />
                        <Label htmlFor="master-tempo">Master Tempo</Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <Switch id="cinema-mode" checked={cinemaMode} onCheckedChange={onCinemaModeChange} />
                        <Label htmlFor="cinema-mode">Modo Cinema</Label>
                    </div>
                </div>
                <Button variant="outline" onClick={onSyncBpm}><GitMerge className="mr-2 h-4 w-4"/> Sync BPM</Button>
                <div className="flex items-center gap-2 border-l border-border pl-4">
                    <AutomatedMixingDialog />
                    <AutomatedBpmDialog />
                </div>
            </div>
            <div className="w-full grid grid-cols-[auto_1fr] items-start justify-center gap-8 pt-2">
                 <div className="w-full flex flex-col items-center gap-2">
                     <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CROSSFADER</Label>
                     <Slider 
                        value={[crossfader]} 
                        onValueChange={(v) => onCrossfaderChange(v[0])} 
                        className="w-full max-w-xs"
                        thumbClassName="h-5 w-3 rounded-none bg-neutral-500 border-neutral-400"
                    />
                </div>
                <ResizableLayout panels={panels} />
            </div>
        </div>
    );
};
