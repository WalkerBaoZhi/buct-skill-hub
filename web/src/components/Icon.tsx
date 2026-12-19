import type { SVGProps } from 'react';

export type IconName = 'mark' | 'search' | 'arrow' | 'document' | 'compass' | 'spark' | 'download' | 'copy' | 'shield' | 'terminal' | 'sun' | 'moon';
const shapes: Record<IconName, string> = {
  mark: 'M12 2 21 7v10l-9 5-9-5V7Zm-9 5 9 5 9-5m-9 5v10M7.5 4.5l9 5',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.2 15.2 20 20',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  document: 'M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Zm0 0v7h7M8 14h8m-8 3h6',
  compass: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM15.5 8.5l-2 5-5 2 2-5Z',
  spark: 'M12 2c0 5.7 4.3 10 10 10-5.7 0-10 4.3-10 10 0-5.7-4.3-10-10-10 5.7 0 10-4.3 10-10Z',
  terminal: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm2.5 5 3 3-3 3m5.5 0h3',
  download: 'M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4',
  copy: 'M15 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2m3-7h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z',
  shield: 'M12 2 4 5v6c0 5 4 8 8 11 4-3 8-6 8-11V5Zm-3 9 2 2 4-4',
  sun: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm0-6v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41',
  moon: 'M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8a8.6 8.6 0 1 0 11.3 11.3Z',
};
export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={shapes[name]} /></svg>;
}
