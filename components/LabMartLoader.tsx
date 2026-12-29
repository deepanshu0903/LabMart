import { Microscope } from 'lucide-react';

export default function LabMartLoader({ message = 'Loading your next page…', compact = false }: {message?: string; compact?: boolean}) {
  return (
    <div className={'lm-loader' + (compact ? ' lm-loader-compact' : '')} role="status" aria-live="polite">
      <div className="lm-loader-inner">
        <div className="lm-loader-art" aria-hidden="true">
          <span className="lm-loader-orbit" />
          <span className="lm-loader-orbit lm-loader-orbit-inner" />
          <span className="lm-loader-dot lm-loader-dot-one" />
          <span className="lm-loader-dot lm-loader-dot-two" />
          <Microscope className="lm-loader-microscope" size={86} strokeWidth={1.65} />
          <span className="lm-loader-beam" />
        </div>
        <span className="lm-loader-brand"><span className="lm-brand-lab">Lab</span><span className="lm-brand-mart">Mart</span></span>
        <p>{message}</p>
        <div className="lm-loader-track" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
