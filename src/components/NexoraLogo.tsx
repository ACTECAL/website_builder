import React from 'react';

// Official Actecal AI-first lockup. Historical export names are kept so existing imports do not break.
interface NexoraLogoProps {
  className?: string;
  style?: React.CSSProperties;
  color?: string;
  size?: number;
}

const WORDMARK_RATIO = 460 / 84;

export const NexoraLogo: React.FC<NexoraLogoProps> = ({ className = '', style = {}, size = 32 }) => {
  const height = Math.round(size * 1.3);
  return (
    <div className={`nexora-logo-container ${className}`} style={{ display: 'flex', alignItems: 'center', ...style }}>
      <img
        src="/actecal-logo.svg"
        alt="Actecal — engineered at altitude"
        width={Math.round(height * WORDMARK_RATIO)}
        height={height}
        style={{ height, width: 'auto', display: 'block' }}
      />
    </div>
  );
};

export const NexoraLogoDramatic = NexoraLogo;
export const NexoraLogoExact = NexoraLogo;

export default NexoraLogo;
