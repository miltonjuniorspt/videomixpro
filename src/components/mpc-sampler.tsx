'use client';

import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Play, Trash2 } from "lucide-react";

export interface Sample {
    channelId: '1' | '2';
    cueTime: number;
}

interface MpcSamplerProps {
    samples: Record<string, Sample>;
    onSetSample: (padId: string) => void;
    onTriggerSample: (padId: string) => void;
    onClearSample: (padId: string) => void;
}

const Pad = ({ 
    label, 
    sample,
    onSet,
    onTrigger,
    onClear,
}: { 
    label: string, 
    sample?: Sample,
    onSet: () => void,
    onTrigger: () => void,
    onClear: () => void,
}) => {
    const [open, setOpen] = useState(false);
    const [isActive, setIsActive] = useState(false);

    const handleLeftClick = () => {
        onTrigger();
        setIsActive(true);
        setTimeout(() => setIsActive(false), 150); // Visual feedback
    };

    const handleRightClick = (e: React.MouseEvent) => {
        e.preventDefault();
        onSet();
    };

    const handleClearClick = () => {
        onClear();
        setOpen(false);
    }
    
    const handleCueClick = () => {
        onTrigger();
        setOpen(false);
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    onClick={handleLeftClick}
                    onContextMenu={handleRightClick}
                    className={cn(
                        "aspect-square w-full h-full p-0 flex flex-col justify-end items-end rounded-lg bg-neutral-700 hover:bg-neutral-600 border-b-4 border-neutral-900 active:border-b-0 active:translate-y-1 transition-all duration-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        isActive && "bg-primary border-b-2 border-primary/50 translate-y-0.5",
                        sample && "bg-blue-800 hover:bg-blue-700 border-blue-950"
                    )}
                >
                    {sample && <span className="text-xs font-bold text-white absolute top-2 left-2">CH{sample.channelId}</span>}
                    <span className="text-xs font-mono text-neutral-400 p-2">{label}</span>
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2" onContextMenu={(e) => e.preventDefault()}>
                 <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCueClick}>
                        <Play className="mr-2 h-4 w-4" />
                        Cue
                    </Button>
                    <Button variant="destructive" size="sm" onClick={handleClearClick}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Excluir
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}

export function MpcSampler({ samples, onSetSample, onTriggerSample, onClearSample }: MpcSamplerProps) {
    const padLayout = [
        ['PAD 13', 'PAD 14', 'PAD 15', 'PAD 16'],
        ['PAD 9', 'PAD 10', 'PAD 11', 'PAD 12'],
        ['PAD 5', 'PAD 6', 'PAD 7', 'PAD 8'],
        ['PAD 1', 'PAD 2', 'PAD 3', 'PAD 4'],
    ];

    return (
        <Card className="w-full max-w-lg p-4 bg-gradient-to-b from-neutral-800 to-neutral-900 backdrop-blur-sm shadow-2xl border border-black/50 rounded-xl transition-all duration-300">
            <div className="grid grid-cols-4 grid-rows-4 gap-3 aspect-square">
                {padLayout.flat().map((label) => (
                    <Pad 
                        key={label} 
                        label={label}
                        sample={samples[label]}
                        onSet={() => onSetSample(label)}
                        onTrigger={() => onTriggerSample(label)}
                        onClear={() => onClearSample(label)}
                    />
                ))}
            </div>
        </Card>
    );
}
