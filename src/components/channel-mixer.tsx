'use client';

import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Card } from "./ui/card";

type EqState = { high: number; mid: number; low: number };

interface ChannelMixerProps {
    volume1: number;
    setVolume1: (val: number) => void;
    volume2: number;
    setVolume2: (val: number) => void;
    eq1: EqState;
    setEq1: (val: EqState) => void;
    eq2: EqState;
    setEq2: (val: EqState) => void;
}

const Knob = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-12 h-12">
                 <Slider
                    value={[value]}
                    onValueChange={(v) => onChange(v[0])}
                    max={100}
                    min={-100}
                    step={1}
                    className="w-12 h-12 opacity-0 cursor-pointer absolute inset-0 z-10"
                />
                <div className="w-12 h-12 rounded-full bg-secondary border-2 border-border flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-background border-2 border-border flex items-center justify-center shadow-inner">
                         <div 
                            className="w-1 h-3 bg-primary rounded-full origin-center"
                            style={{ transform: `rotate(${value * 1.35}deg) translateY(-5px)`}}
                        ></div>
                    </div>
                </div>
            </div>
            <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
        </div>
    );
};

export function ChannelMixer({ volume1, setVolume1, volume2, setVolume2, eq1, setEq1, eq2, setEq2 }: ChannelMixerProps) {
    return (
        <Card className="w-full max-w-xs p-4 bg-card/80 backdrop-blur-sm">
            <div className="grid grid-cols-2 gap-4">
                {/* Channel 1 */}
                <div className="flex flex-col items-center gap-3 border-r border-border pr-4">
                    <Label className="font-bold">CH 1</Label>
                    <div className="flex flex-col gap-3">
                        <Knob label="HIGH" value={eq1.high} onChange={(v) => setEq1({...eq1, high: v})} />
                        <Knob label="MID" value={eq1.mid} onChange={(v) => setEq1({...eq1, mid: v})} />
                        <Knob label="LOW" value={eq1.low} onChange={(v) => setEq1({...eq1, low: v})} />
                    </div>
                    <div className="h-24 w-8 flex flex-col items-center pt-2">
                         <Slider
                            value={[volume1]}
                            onValueChange={(v) => setVolume1(v[0])}
                            orientation="vertical"
                            className="h-full"
                        />
                    </div>
                    <Label className="text-xs font-semibold text-muted-foreground">VOL</Label>
                </div>
                {/* Channel 2 */}
                <div className="flex flex-col items-center gap-3">
                     <Label className="font-bold">CH 2</Label>
                    <div className="flex flex-col gap-3">
                        <Knob label="HIGH" value={eq2.high} onChange={(v) => setEq2({...eq2, high: v})} />
                        <Knob label="MID" value={eq2.mid} onChange={(v) => setEq2({...eq2, mid: v})} />
                        <Knob label="LOW" value={eq2.low} onChange={(v) => setEq2({...eq2, low: v})} />
                    </div>
                     <div className="h-24 w-8 flex flex-col items-center pt-2">
                         <Slider
                            value={[volume2]}
                            onValueChange={(v) => setVolume2(v[0])}
                            orientation="vertical"
                            className="h-full"
                        />
                    </div>
                    <Label className="text-xs font-semibold text-muted-foreground">VOL</Label>
                </div>
            </div>
        </Card>
    );
}
