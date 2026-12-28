// A photo, or a soft gradient tile in its place until the church sends one.
// While building, the tile is labelled with what goes there.

import { PREVIEW } from '@/lib/fill';

export default function Photo({ src, alt = '', label, className = '', style, gray }) {
  return (
    <div className={`photo ${className}`} style={style}>
      {src ? (
        <img src={src} alt={alt} style={gray ? { filter: 'grayscale(1)' } : undefined} />
      ) : (
        PREVIEW && label && <span className="photo-label">{label}</span>
      )}
    </div>
  );
}
