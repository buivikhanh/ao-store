import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gray-50 text-gray-300 ${className}`}>
        <ImageOff size={36} />
      </div>
    );
  }

  return (
    <img src={src} alt={alt} loading='lazy' onError={() => setFailed(true)} className={className} />
  );
}
