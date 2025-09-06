'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { GitMerge, Waves } from 'lucide-react';
import { AutomatedMixingDialog } from './automated-mixing-dialog';
import { AutomatedBpmDialog } from './automated-bpm-dialog';
import { Slider } from './ui/slider';
import { Knob } from './knob';

interface MixerControlsProps {
  bpm: number;
  masterTempo: boolean;
  onMasterTempoChange: (value: boolean) => void;
  crossfader: number;
  onCrossfaderChange: (value: number) => void;
  filter1: number;
  setFilter1: (val: number) => void;
  filter2: number;
  setFilter2: (val: number) => void;
}

export const MixerControls: FC<MixerControlsProps> = ({ 
    bpm, 
    masterTempo, 
    onMasterTempoChange, 
    crossfader, 
    onCrossfaderChange,
    filter1,
    setFilter1,
    filter2,
    setFilter2
}) => {
    return (
        <div className="flex flex-col gap-4 w-full max-w-md items-center">
            <div className="flex gap-6 items-center">
                <div className="flex flex-col items-center gap-1">
                    <div className="text-5xl font-bold font-mono tracking-tighter text-primary">{bpm.toFixed(2)}</div>
                    <div className="text-sm font-semibold text-muted-foreground">BPM</div>
                </div>
                <div className="flex items-center gap-2">
                    <Switch id="master-tempo" checked={masterTempo} onCheckedChange={onMasterTempoChange} />
                    <Label htmlFor="master-tempo">Master Tempo</Label>
                </div>
                <Button variant="outline"><GitMerge className="mr-2 h-4 w-4"/> Sync BPM</Button>
                <div className="flex items-center gap-2 border-l border-border pl-4">
                    <AutomatedMixingDialog />
                    <AutomatedBpmDialog />
                </div>
            </div>
            <div className="w-full max-w-xs flex flex-col items-center gap-2">
                 <div className="grid grid-cols-[1fr_auto_1fr] w-full gap-4 items-center">
                    <Knob label="FILTER" value={filter1} onChange={setFilter1} />
                    <div className="flex flex-col items-center gap-1 w-32">
                         <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CROSSFADER</Label>
                         <Slider 
                            value={[crossfader]} 
                            onValueChange={(v) => onCrossfaderChange(v[0])} 
                            className="w-full"
                            thumbClassName="h-5 w-3 rounded-none bg-neutral-500 border-neutral-400"
                        />
                    </div>
                    <Knob label="FILTER" value={filter2} onChange={setFilter2} />
                </div>
            </div>
        </div>
    );
};