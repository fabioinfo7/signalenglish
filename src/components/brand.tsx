import logo from '@/assets/logo-signalenglish.png.asset.json';
export function Brand() {
  return <div className="brand"><img src={logo.url} alt="SignalEnglish — UM NOVO HORIZONTE" width={1017} height={303} fetchPriority="high" /></div>;
}
