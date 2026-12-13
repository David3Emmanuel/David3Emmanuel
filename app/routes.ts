import { type RouteConfig, index, route } from '@react-router/dev/routes'

export default [
  index('routes/home.tsx'),
  route('projects', 'routes/projects.tsx'),
  route('projects/:slug', 'routes/projects.$slug.tsx'),
  route('newsletter', 'routes/newsletter.tsx'),
  route('newsletter/confirm', 'routes/newsletter.confirm.tsx'),
  route('newsletter/unsubscribe', 'routes/newsletter.unsubscribe.tsx'),
  route('blog', 'routes/blog.tsx'),
  route('blog/:slug', 'routes/blog.$slug.tsx'),
  route('blog/category/:slug', 'routes/blog.category.$slug.tsx'),
  route('blog/tag/:slug', 'routes/blog.tag.$slug.tsx'),
  route('rss.xml', 'routes/rss[.]xml.tsx'),
  route('sitemap.xml', 'routes/sitemap[.]xml.tsx'),
  route('preview', 'routes/preview.tsx'),
  route('preview/exit', 'routes/preview.exit.tsx'),
] satisfies RouteConfig
