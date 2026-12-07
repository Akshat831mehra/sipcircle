import { ImageResponse } from 'next/og';

export const alt = 'SipCircle — Jaipur’s multi-café coffee membership';
export const size = { width: 1200, height: 630 } as const;
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#F3EADB',
          padding: 72,
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -120,
            top: -170,
            width: 620,
            height: 620,
            borderRadius: '50%',
            border: '38px solid #E7CDB4',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 92,
            bottom: -230,
            width: 430,
            height: 430,
            borderRadius: '50%',
            background: '#DFA06E',
            display: 'flex',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '5px solid #3B2418',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 21,
              fontWeight: 700,
              color: '#3B2418',
            }}
          >
            S
          </div>
          <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: -0.5, color: '#2A1A11' }}>
            SipCircle
          </div>
          <div
            style={{
              marginLeft: 12,
              padding: '8px 16px',
              borderRadius: 999,
              background: '#2A1A11',
              color: '#F9F3E9',
              fontSize: 15,
              letterSpacing: 1.2,
            }}
          >
            JAIPUR
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 19, letterSpacing: 3, color: '#9A5F35' }}>
            FOUNDING MEMBERSHIPS OPENING SOON
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 82,
              lineHeight: 1.02,
              letterSpacing: -4,
              fontWeight: 700,
              color: '#2A1A11',
              maxWidth: 780,
            }}
          >
            One membership.
            <br />
            <span style={{ color: '#9A5F35' }}>Every coffee.</span>
          </div>
          <div style={{ fontSize: 28, color: '#6B5547', maxWidth: 660 }}>
            Explore independent cafés across 12 Jaipur neighbourhoods.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 17, color: '#6B5547' }}>
          <div style={{ width: 36, height: 3, background: '#2A1A11', display: 'flex' }} />
          sipcircle.in
        </div>
      </div>
    ),
    size,
  );
}
