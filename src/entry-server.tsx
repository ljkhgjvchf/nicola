// Build-time prerender entry (see scripts/prerender.mjs). Renders the SPA routes to HTML so
// crawlers get the text, H1 and per-page head tags without running JS.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LanguageProvider, translations } from './contexts/LanguageContext';
import { AppRoutes } from './App';
import { caseStudiesData } from './pages/CaseStudy';

const SITE = 'https://www.convertleads.xyz';
const ORG = { '@type': 'Organization', name: 'Convertleads', url: `${SITE}/`, logo: `${SITE}/ai-landing/assets/favicon-c-source.png` };
const AUTHOR = { '@type': 'Person', name: 'Nicola Da Dalto', url: `${SITE}/en`, sameAs: ['https://www.linkedin.com/in/nicoladadalto/'] };
const en = (k: keyof typeof translations) => translations[k].en;

export type Page = { url: string; title: string; description: string; image: string; type: 'article' | 'website'; jsonLd: object[] };

const crumbs = (items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});

export const pages: Page[] = [
  ...Object.entries(caseStudiesData).map(([slug, cs]) => {
    const url = `/case-study/${slug}`;
    const description = `${cs.clientName} case study by Nicola Da Dalto: ${cs.tagline}. ${cs.subtitle}.`;
    const image = cs.imageUrl.startsWith('/') ? `${SITE}${cs.imageUrl}` : cs.imageUrl;
    return {
      url, description, image, type: 'article' as const,
      title: `${cs.clientName} case study | Convertleads`,
      jsonLd: [
        { '@context': 'https://schema.org', '@type': 'Article', headline: `${cs.clientName}: ${cs.subtitle}`, description, image, author: AUTHOR, publisher: ORG, mainEntityOfPage: `${SITE}${url}` },
        crumbs([['Home', '/'], [cs.clientName, url]]),
      ],
    };
  }),
  {
    url: '/blog', type: 'website', image: `${SITE}/ai-landing/assets/og-en.png`,
    title: 'Blog: notes on shipping with AI | Convertleads',
    description: en('blog.subtitle'),
    jsonLd: [crumbs([['Home', '/'], ['Blog', '/blog']])],
  },
  {
    url: '/blog/how-i-built-this-site', type: 'article', image: `${SITE}/ai-landing/assets/og-en.png`,
    title: `${en('blog.post1.title')} | Convertleads`,
    description: en('blog.post1.excerpt'),
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'Article', headline: en('blog.post1.title'), description: en('blog.post1.excerpt'), author: AUTHOR, publisher: ORG, mainEntityOfPage: `${SITE}/blog/how-i-built-this-site` },
      crumbs([['Home', '/'], ['Blog', '/blog'], [en('blog.post1.title'), '/blog/how-i-built-this-site']]),
    ],
  },
  {
    url: '/tools', type: 'website', image: `${SITE}/ai-landing/assets/og-en.png`,
    title: 'Free AI tools | Convertleads',
    description: en('tools.subtitle'),
    jsonLd: [crumbs([['Home', '/'], ['Free Tools', '/tools']])],
  },
];

export function render(url: string) {
  return renderToString(
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <LanguageProvider>
        <QueryClientProvider client={new QueryClient()}>
          <TooltipProvider>
            <StaticRouter location={url}>
              <AppRoutes />
            </StaticRouter>
          </TooltipProvider>
        </QueryClientProvider>
      </LanguageProvider>
    </ThemeProvider>,
  );
}
