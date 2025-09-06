'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { GitMerge, Waves, Blend, RectangleHorizontal, Sparkles, ArrowRightLeft, ZoomIn } from 'lucide-react';
import { AutomatedMixingDialog } from './automated-mixing-dialog';
import { AutomatedBpmDialog } from './automated-bpm-dialog';
import { Slider } from './ui/slider';
import { Input } from './ui/input';

interface MixerControlsProps {
  bpm: number;
  onBpmChange: (value: number) => void;
  masterTempo: boolean;
  onMasterTempoChange: (value: boolean) => void;
  crossfader: number;
  onCrossfaderChange: (value: number) => void;
  onSyncBpm: () => void;
}

export const MixerControls: FC<MixerControlsProps> = ({ 
    bpm, 
    onBpmChange,
    masterTempo, 
    onMasterTempoChange, 
    crossfader, 
    onCrossfaderChange,
    onSyncBpm,
}) => {
    return (
        <div className="flex flex-col gap-4 w-full max-w-xl items-center">
            <div className="flex gap-6 items-center">
                <div className="flex flex-col items-center gap-1">
                    <Input 
                      type="number"
                      value={bpm.toFixed(2)}
                      onChange={(e) => onBpmChange(parseFloat(e.target.value))}
                      className="w-36 text-5xl font-bold font-mono tracking-tighter text-primary bg-transparent border-none text-center h-auto p-0"
                    />
                    <div className="text-sm font-semibold text-muted-foreground">BPM</div>
                </div>
                <div className="flex items-center gap-2">
                    <Switch id="master-tempo" checked={masterTempo} onCheckedChange={onMasterTempoChange} />
                    <Label htmlFor="master-tempo">Master Tempo</Label>
                </div>
                <Button variant="outline" onClick={onSyncBpm}><GitMerge className="mr-2 h-4 w-4"/> Sync BPM</Button>
                <div className="flex items-center gap-2 border-l border-border pl-4">
                    <AutomatedMixingDialog />
                    <AutomatedBpmDialog />
                </div>
            </div>
            <div className="w-full flex items-center justify-center gap-8 pt-2">
                 <div className="w-full max-w-xs flex flex-col items-center gap-2">
                     <div className="w-48">
                         <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CROSSFADER</Label>
                         <Slider 
                            value={[crossfader]} 
                            onValueChange={(v) => onCrossfaderChange(v[0])} 
                            className="w-full"
                            thumbClassName="h-5 w-3 rounded-none bg-neutral-500 border-neutral-400"
                        />
                    </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">VIDEO FX</Label>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon"><Blend /></Button>
                        <Button variant="outline" size="icon"><RectangleHorizontal /></Button>
                        <Button variant="outline" size="icon"><Sparkles /></Button>
                        <Button variant="outline" size="icon"><ArrowRightLeft /></Button>
                        <Button variant="outline" size="icon"><ZoomIn /></Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
