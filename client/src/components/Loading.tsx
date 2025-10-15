import React from 'react';

export function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh]">
      <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full"></div>
      <p className="mt-4 text-lg font-medium">Loading application...</p>
    </div>
  );
}