import { ImageResponse } from 'next/og';

export const alt = 'Smart Krishi AI — Bangladesh Precision Farming & Crop Profit Platform';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #072617 0%, #0c3e26 55%, #15803d 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: '#dcfce7',
              color: '#14532d',
              fontSize: '28px',
              fontWeight: 900,
            }}
          >
            SK
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Smart Krishi AI
            </span>
            <span style={{ fontSize: '16px', color: '#a7f3d0' }}>
              Bangladesh Precision Agriculture Platform
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '960px' }}>
          <div
            style={{
              fontSize: '60px',
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: '#ffffff',
            }}
          >
            Data-Verified Crop Guides, Live Weather & 3-Year Market Profit
          </div>
          <div style={{ fontSize: '24px', color: '#d1fae5', lineHeight: 1.4 }}>
            51+ Crops • 80+ BARI/BRRI Varieties • 495 Upazilas • Bangla Voice AI
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.18)',
            paddingTop: '22px',
            fontSize: '18px',
            color: '#bbf7d0',
          }}
        >
          <span>Open-Meteo • ISRIC SoilGrids • FAOSTAT • BARC • BRRI / BARI</span>
          <span style={{ fontWeight: 700, color: '#fde68a' }}>smartkrishi.bd</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
