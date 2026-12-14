import { useEffect, useState } from 'react';
export function useTheme() {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.classList.contains('light')); }, []);
  function toggle() { const next = !light; setLight(next); document.documentElement.classList.toggle('light', next); }
  return { light, toggle };
}
