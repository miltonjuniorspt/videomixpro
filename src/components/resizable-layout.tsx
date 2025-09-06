'use client';

import React, { useState, useEffect } from 'react';
import RGL, { WidthProvider } from 'react-grid-layout';

const ReactGridLayout = WidthProvider(RGL);

interface Panel {
  id: string;
  content: React.ReactNode;
}

interface ResizableLayoutProps {
  panels: Panel[];
}

export function ResizableLayout({ panels }: ResizableLayoutProps) {
  const [isMounted, setIsMounted] = useState(false);

  const defaultLayout = panels.map((panel, index) => {
      if (panel.id === 'video-fx') {
        return { i: 'video-fx', x: 0, y: 0, w: 4, h: 4, minW: 3, minH: 4 };
      }
      return { i: 'text-fx', x: 4, y: 0, w: 8, h: 4, minW: 4, minH: 4 };
  });

  const getInitialLayout = () => {
    if (typeof window === 'undefined') {
      return defaultLayout;
    }
    try {
      const savedLayout = localStorage.getItem('mixer-layout');
      return savedLayout ? JSON.parse(savedLayout) : defaultLayout;
    } catch (error) {
      console.error("Failed to parse layout from localStorage", error);
      return defaultLayout;
    }
  };
  
  const [layout, setLayout] = useState(getInitialLayout);

  useEffect(() => {
    if (!isMounted) {
        setLayout(getInitialLayout());
        setIsMounted(true);
    }
  }, [isMounted]); 

  const handleLayoutChange = (newLayout: RGL.Layout[]) => {
    try {
        localStorage.setItem('mixer-layout', JSON.stringify(newLayout));
        setLayout(newLayout);
    } catch (error) {
        console.error("Failed to save layout to localStorage", error);
    }
  };

  if (!isMounted) {
    return (
        <div className="w-full h-[180px]"></div>
    );
  }

  return (
    <ReactGridLayout
      layout={layout}
      onLayoutChange={handleLayoutChange}
      cols={12}
      rowHeight={30}
      draggableHandle=".react-grid-drag-handle"
      className="w-full"
    >
      {panels.map((panel) => (
        <div key={panel.id} className="group bg-card/50 rounded-lg p-2 flex flex-col">
            <div className="react-grid-drag-handle cursor-move h-4 w-full flex-shrink-0 rounded-t-md mb-1 flex items-center justify-center">
              <div className="w-8 h-1 bg-muted rounded-full" />
            </div>
            <div className="flex-grow overflow-hidden">
                {panel.content}
            </div>
        </div>
      ))}
    </ReactGridLayout>
  );
}
