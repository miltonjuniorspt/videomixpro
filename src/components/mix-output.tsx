'use client';

import { useEffect, useRef } from 'react';
import { Monitor } from 'lucide-react';
import type { VideoTransitionType } from './mixer-controls';
import { cn } from '@/lib/utils';

interface MixOutputProps {
    stream1: MediaStream | null;
    stream2: MediaStream | null;
    crossfader: number; // 0 (left) to 100 (right)
    transitionType: VideoTransitionType;
    cinemaMode: boolean;
}

export function MixOutput({ stream1, stream2, crossfader, transitionType, cinemaMode }: MixOutputProps) {
    const output1Ref = useRef<HTMLVideoElement>(null);
    const output2Ref = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const output1 = output1Ref.current;
        if (output1 && stream1) {
            output1.srcObject = stream1;
            output1.play().catch(e => console.error("Error playing mix output 1:", e));
        }
    }, [stream1]);

    useEffect(() => {
        const output2 = output2Ref.current;
        if (output2 && stream2) {
            output2.srcObject = stream2;
            output2.play().catch(e => console.error("Error playing mix output 2:", e));
        }
    }, [stream2]);

    const hasVideo1 = !!stream1;
    const hasVideo2 = !!stream2;

    const getTransitionStyles = () => {
        const progress = crossfader / 100; // 0 to 1
        
        switch (transitionType) {
            case 'wipe':
                return {
                    style1: {},
                    style2: { clipPath: `inset(0 ${100 * (1 - progress)}% 0 0)` }
                };
            case 'tiktok':
                 return {
                    style1: {},
                    style2: { clipPath: `inset(0 0 ${100 * (1 - progress)}% 0)` }
                };
            case 'slide':
                 return {
                    style1: { transform: `translateX(${-100 * progress}%)` },
                    style2: { transform: `translateX(${100 * (1 - progress)}%)` }
                };
            case 'zoom':
                 return {
                    style1: { transform: `scale(${1 - progress * 0.5})`, opacity: 1 - progress },
                    style2: { transform: `scale(${0.5 + progress * 0.5})`, opacity: progress }
                };
            case 'blend':
            default:
                const opacity1 = crossfader <= 50 ? 1 : 1 - (crossfader - 50) / 50;
                const opacity2 = crossfader >= 50 ? 1 : crossfader / 50;
                return {
                    style1: { opacity: opacity1 },
                    style2: { opacity: opacity2 }
                };
        }
    }

    const { style1, style2 } = getTransitionStyles();

    return (
        <div className="relative w-full aspect-video bg-card rounded-xl shadow-lg flex items-center justify-center text-muted-foreground border-2 border-primary/50 ring-4 ring-primary/20 overflow-hidden">
            {!hasVideo1 && !hasVideo2 && (
                 <div className="text-center">
                    <Monitor size={48} className="mx-auto text-primary" />
                    <p className="mt-4 font-semibold text-lg text-foreground">Mix Output</p>
                </div>
            )}
            
            {hasVideo1 && (
                <video
                    ref={output1Ref}
                    className={cn("absolute top-0 left-0 w-full h-full object-contain", transitionType !== 'blend' && 'transition-all duration-200')}
                    style={style1}
                    playsInline
                    muted
                />
            )}
            
            {hasVideo2 && (
                 <video
                    ref={output2Ref}
                    className={cn("absolute top-0 left-0 w-full h-full object-contain", transitionType !== 'blend' && 'transition-all duration-200')}
                    style={style2}
                    playsInline
                    muted
                />
            )}

            {cinemaMode && (
                <>
                    <div className="absolute top-0 left-0 w-full h-[12%] bg-black pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-full h-[12%] bg-black pointer-events-none" />
                </>
            )}
        </div>
    );
}
