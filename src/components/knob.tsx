'use client';

import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

export const Knob = ({ label, value, onChange, min = -100, max = 100 }: { label: string; value: number; onChange: (v: number) => void, min?: number, max?:number }) => {
    const rotation = ((value - min) / (max - min)) * 270 - 135; // Map value to -135 to 135 degrees

    return (
        <div className="flex flex-col items-center gap-1.5 w-16">
            <div className="relative w-12 h-12">
                 <Slider
                    value={[value]}
                    onValueChange={(v) => onChange(v[0])}
                    max={max}
                    min={min}
                    step={1}
                    className="w-12 h-12 opacity-0 cursor-pointer absolute inset-0 z-10"
                />
                 <div className="w-12 h-12 rounded-full bg-neutral-800 border-2 border-neutral-900 flex items-center justify-center shadow-inner shadow-black/50 absolute inset-0">
                    <div 
                        className="w-10 h-10 rounded-full bg-gradient-to-b from-neutral-600 to-neutral-700 shadow-md relative transition-transform"
                        style={{ transform: `rotate(${rotation}deg)` }}
                    >
                         <div 
                            className="absolute top-1 left-1/2 -ml-px h-3 w-0.5 bg-primary/80 shadow-[0_0_3px_hsl(var(--primary))]"
                        ></div>
                    </div>
                </div>
            </div>
            <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</Label>
        </div>
    );
};
