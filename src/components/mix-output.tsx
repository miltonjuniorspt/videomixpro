'use client';

import { useEffect, useRef } from 'react';
import { Monitor } from 'lucide-react';

interface MixOutputProps {
    stream1: MediaStream | null;
    stream2: MediaStream | null;
    crossfader: number; // 0 (left) to 100 (right)
}

export function MixOutput({ stream1, stream2, crossfader }: MixOutputProps) {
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

    const opacity1 = crossfader <= 50 ? 1 : 1 - (crossfader - 50) / 50;
    const opacity2 = crossfader >= 50 ? 1 : crossfader / 50;

    const hasVideo1 = !!stream1;
    const hasVideo2 = !!stream2;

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
                    className="absolute top-0 left-0 w-full h-full object-contain transition-opacity duration-100"
                    style={{ opacity: opacity1 }}
                    playsInline
                    muted
                />
            )}
            
            {hasVideo2 && (
                 <video
                    ref={output2Ref}
                    className="absolute top-0 left-0 w-full h-full object-contain transition-opacity duration-100"
                    style={{ opacity: opacity2 }}
                    playsInline
                    muted
                />
            )}
        </div>
    );
}
