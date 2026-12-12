import { HERO_IMAGES } from '../lib/ai';

export default function Background() {
  return (
    <>
      <div className="bg-slideshow" aria-hidden="true">
        {HERO_IMAGES.map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </div>
      <div className="bg-wash" aria-hidden="true" />
      <div className="orb" aria-hidden="true" style={{ width: 320, height: 320, background: '#e8c88a', top: '12%', right: '-80px' }} />
      <div className="orb" aria-hidden="true" style={{ width: 260, height: 260, background: '#8a6b4a', bottom: '8%', left: '-70px', animationDelay: '4s' }} />
    </>
  );
}
