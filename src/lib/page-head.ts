export function pageHead(title: string) {
  const description = 'Seu inglês, no seu ritmo. Uma jornada para a vida e o trabalho offshore.';
  return { meta: [{ title: `${title} | SignalEnglish` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | SignalEnglish` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] };
}
