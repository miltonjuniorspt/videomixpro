import { Disc3 } from 'lucide-react';

export function Header() {
    return (
        <header className="flex items-center h-16 px-6 border-b border-border shrink-0 z-10 bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
                <Disc3 className="w-8 h-8 text-primary" />
                <h1 className="text-xl font-bold tracking-tighter">VideoMix Pro</h1>
            </div>
        </header>
    );
}
