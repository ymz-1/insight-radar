import { RadarSweep } from '../ui/radar-sweep';

export function RadarDecoration() {
  return (
    <div className="fixed top-1/2 right-0 -translate-y-1/2 translate-x-1/3 w-[500px] h-[500px] pointer-events-none opacity-20 z-0">
      <RadarSweep className="w-full h-full" />
    </div>
  );
}
