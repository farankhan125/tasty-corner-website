import { useState } from 'react';

// An image that fades in once it has loaded, instead of popping in.
export default function FadeImage({ className = '', onLoad, ...props }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <img
      {...props}
      // Cached images can finish loading before React attaches onLoad.
      ref={(node) => {
        if (node?.complete && node.naturalWidth > 0) setLoaded(true);
      }}
      onLoad={(event) => {
        setLoaded(true);
        onLoad?.(event);
      }}
      className={`transition-[opacity,transform,scale] duration-700 ease-out ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}