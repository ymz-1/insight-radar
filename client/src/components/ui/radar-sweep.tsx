import { cn } from '../../lib/utils';

export function RadarSweep({ className }: { className?: string }) {
  return (
    <div className={cn('relative flex items-center justify-center', className)}>
      <div className="absolute w-full h-full rounded-full border border-teal-500/10" />
      <div className="absolute w-[75%] h-[75%] rounded-full border border-teal-500/15" />
      <div className="absolute w-[50%] h-[50%] rounded-full border border-teal-500/20" />
      <div
        className="absolute w-full h-full rounded-full overflow-hidden animate-[radar-sweep_4s_linear_infinite]"
        style={{ background: 'conic-gradient(from 0deg, transparent 0deg, rgba(13,148,136,0.15) 30deg, transparent 60deg)' }}
      />
      <div className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_12px_rgba(20,184,166,0.8)]" />
    </div>
  );
}
