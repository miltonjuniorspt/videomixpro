'use client';

import { useEffect, useRef, RefObject } from 'react';
import { Monitor } from 'lucide-react';

interface MixOutputProps {
    video1Ref?: RefObject<HTMLVideoElement>;
    video2Ref?: RefObject<HTMLVideoElement>;
    crossfader: number; // 0 (left) to 100 (right)
}

export function MixOutput({ video1Ref, video2Ref, crossfader }: MixOutputProps) {
    const output1Ref = useRef<HTMLVideoElement>(null);
    const output2Ref = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const video1 = video1Ref?.current;
        const output1 = output1Ref.current;
        if (video1 && output1 && video1.srcObject) {
            output1.srcObject = video1.captureStream();
            output1.play().catch(e => console.error("Error playing mix output 1:", e));
        }
    }, [video1Ref]);

    useEffect(() => {
        const video2 = video2Ref?.current;
        const output2 = output2Ref.current;
        if (video2 && output2 && video2.srcObject) {
            output2.srcObject = video2.captureStream();
            output2.play().catch(e => console.error("Error playing mix output 2:", e));
        }
    }, [video2Ref]);

    const opacity1 = crossfader > 50 ? Math.max(0, 1 - (crossfader - 50) / 50) : 1;
    const opacity2 = crossfader < 50 ? Math.max(0, crossfader / 50) : 1;

    const hasVideo1 = !!video1Ref?.current?.srcObject;
    const hasVideo2 = !!video2Ref?.current?.srcObject;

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
