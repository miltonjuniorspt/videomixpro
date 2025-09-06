'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { GitMerge, Loader2, Radio, Play, Pause } from 'lucide-react';
import { AutomatedMixingDialog } from './automated-mixing-dialog';
import { AutomatedBpmDialog } from './automated-bpm-dialog';
import { Slider } from './ui/slider';
import { Input } from './ui/input';
import type { TextFxState } from './text-overlay';
import { VideoFxPopover, type VideoTransitionType } from './video-fx-popover';
import { TextFxPopover } from './text-fx-popover';
import { cn } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger } from './ui/tabs';


interface MixerControlsProps {
  isPlaying: boolean;
  onPlayPauseToggle: () => void;
  bpm: number;
  onBpmChange: (value: number) => void;
  masterTempo: boolean;
  onMasterTempoChange: (value: boolean) => void;
  crossfader: number;
  onCrossfaderChange: (value: number) => void;
  onSyncBpm: () => void;
  videoTransition: VideoTransitionType;
  onVideoTransitionChange: (type: VideoTransitionType) => void;
  textFxState: TextFxState;
  onTextFxChange: (state: TextFxState) => void;
  isRecording: boolean;
  onRecToggle: () => void;
  isRendering: boolean;
  viewMode: 'mixer' | 'mpc';
  onViewModeChange: (mode: 'mixer' | 'mpc') => void;
}

export const MixerControls: FC<MixerControlsProps> = ({ 
    isPlaying,
    onPlayPauseToggle,
    bpm, 
    onBpmChange,
    masterTempo, 
    onMasterTempoChange, 
    crossfader, 
    onCrossfaderChange,
    onSyncBpm,
    videoTransition,
    onVideoTransitionChange,
    textFxState,
    onTextFxChange,
    isRecording,
    onRecToggle,
    isRendering,
    viewMode,
    onViewModeChange
}) => {
    return (
        <div className="flex flex-col gap-4 w-full max-w-4xl items-center">
            <div className="w-full flex flex-col items-center gap-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CROSSFADER</Label>
                <Slider 
                    value={[crossfader]} 
                    onValueChange={(v) => onCrossfaderChange(v[0])} 
                    className="w-full"
                    thumbClassName="h-5 w-3 rounded-none bg-neutral-500 border-neutral-400"
                />
            </div>
             <div className="w-full flex justify-between items-center gap-4 pt-2">
                 <div className="flex items-center gap-2">
                    <Button size="lg" onClick={onPlayPauseToggle} className="w-16 h-16 rounded-full text-2xl">
                        {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                    </Button>
                    <Button 
                        size="default" 
                        variant="destructive"
                        className={cn(
                            "w-24 h-10 rounded-md",
                            !isRecording && "bg-muted-foreground hover:bg-destructive/90"
                        )}
                        onClick={onRecToggle}
                        disabled={isRendering}
                        >
                        {isRendering ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Radio className="mr-2 h-4 w-4" />}
                        {isRendering ? '...' : 'REC'}
                    </Button>
                     <Button variant="outline" onClick={onSyncBpm}><GitMerge className="mr-2 h-4 w-4"/> Sync</Button>
                </div>
                
                 <div className="flex items-center justify-end gap-4">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <AutomatedMixingDialog />
                            <AutomatedBpmDialog />
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex flex-col items-center gap-1">
                                <Input 
                                type="number"
                                value={bpm.toFixed(2)}
                                onChange={(e) => onBpmChange(parseFloat(e.target.value))}
                                className="w-28 text-3xl font-bold font-mono tracking-tighter text-primary bg-transparent border-none text-center h-auto p-0"
                                />
                                <div className="text-xs font-semibold text-muted-foreground">BPM</div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch id="master-tempo" checked={masterTempo} onCheckedChange={onMasterTempoChange} />
                                <Label htmlFor="master-tempo" className="text-xs">Master</Label>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center justify-center">
                        <Tabs value={viewMode} onValueChange={(v) => onViewModeChange(v as any)} className="w-[150px]">
                            <TabsList className="grid w-full grid-cols-2 h-10">
                                <TabsTrigger value="mixer">Mixer</TabsTrigger>
                                <TabsTrigger value="mpc">MPC</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                        <VideoFxPopover 
                            videoTransition={videoTransition}
                            onVideoTransitionChange={onVideoTransitionChange}
                        />
                        <TextFxPopover
                            textFxState={textFxState}
                            onTextFxChange={onTextFxChange}
                        />
                    </div>
                 </div>
            </div>
        </div>
    );
};
