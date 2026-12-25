'use client';

import React, { useEffect, useState } from 'react';
import { FALLBACK_IMAGE_DATA_URI } from '@/lib/images';

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

export function SmartImage({ src, alt, className = '', ...props }: SmartImageProps) {
  const [currentSrc, setCurrentSrc] = useState<string>(src || FALLBACK_IMAGE_DATA_URI);

  useEffect(() => {
    setCurrentSrc(src || FALLBACK_IMAGE_DATA_URI);
  }, [src]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (currentSrc !== FALLBACK_IMAGE_DATA_URI) {
          setCurrentSrc(FALLBACK_IMAGE_DATA_URI);
        }
      }}
      className={className}
      {...props}
    />
  );
}
