import type { Route } from './+types/projects.$slug'
import { Link, data } from 'react-router'
import Header from '../components/Header'
import Footer from '../components/Footer'
import NewsletterSignup from '../components/NewsletterSignup'
import PreviewBanner from '../components/PreviewBanner'
import { handleNewsletterSubmission } from '../lib/newsletter'
import { env } from '../lib/env'
import { isPreviewRequest } from '../lib/preview.server'
import { fetchProfile, fetchProjectBySlug } from '../lib/strapi'
import type { Project } from '../lib/types'

const SITE_URL = env.SITE_URL.replace(/\/$/, '')

interface Artifact {
  label: string
  detail: string
  href: string
}

function projectArtifacts(project: Project): Artifact[] {
  const artifacts: Array<Omit<Artifact, 'href'> & { href?: string | null }> = [
    { label: 'Live demo', detail: 'Try it yourself', href: project.demo },
    ...(project.liveLinks ?? []).map((link) => ({
      label: link.label,
      detail: 'Try it yourself',
      href: link.url,
    })),
    { label: 'Demo video', detail: 'See it in action', href: project.video },
    {
      label: 'Write-up',
      detail: project.writeUp?.title ?? '',
      href: project.writeUp ? `/blog/${project.writeUp.slug}` : null,
    },
    { label: 'Package', detail: 'Install and use it', href: project.package },
    { label: 'Paper', detail: 'Read the paper', href: project.paper },
    { label: 'Preprint', detail: 'Read the preprint', href: project.preprint },
    { label: 'Source code', detail: 'Browse the code', href: project.github },
  ]
  return artifacts.filter((artifact): artifact is Artifact =>
    Boolean(artifact.href),
  )
}

/**
 * Rendered in the body rather than through `meta`: the ad script injects its own
 * tags into the head, which React then mistakes for this one when hydrating.
 */
function structuredData(project: Project): string {
  const image = project.image?.url
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    url: `${SITE_URL}/projects/${project.slug}`,
    ...(image ? { image } : {}),
    ...(project.techStack?.length
      ? { keywords: project.techStack.join(', ') }
      : {}),
    author: { '@type': 'Person', name: 'David Emmanuel', url: SITE_URL },
  }).replace(/</g, '\\u003c')
}

export function meta({ data }: Route.MetaArgs) {
  if (!data?.project) return [{ title: 'Project Not Found' }]

  const { project } = data
  const url = `${SITE_URL}/projects/${project.slug}`
  const image = project.image?.url

  return [
    { title: `${project.title} - David Emmanuel` },
    { name: 'description', content: project.description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:title', content: project.title },
    { property: 'og:description', content: project.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: url },
    {
      name: 'twitter:card',
      content: image ? 'summary_large_image' : 'summary',
    },
    ...(image ? [{ property: 'og:image', content: image }] : []),
  ]
}

export function headers() {
  return {
    'Content-Security-Policy': `frame-ancestors 'self' ${env.STRAPI_URL.replace(/\/$/, '')}`,
  }
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const isPreview = await isPreviewRequest(request)

  const [project, profile] = await Promise.all([
    fetchProjectBySlug(params.slug, isPreview ? 'draft' : undefined),
    fetchProfile(),
  ])

  return data({ project, profile, isPreview }, { status: project ? 200 : 404 })
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()

  if (formData.get('intent') === 'newsletter') {
    return data({
      newsletter: await handleNewsletterSubmission(request, formData),
    })
  }

  return data({ error: 'Unknown action.' }, { status: 400 })
}

export default function ProjectPage({ loaderData }: Route.ComponentProps) {
  const { project, profile, isPreview } = loaderData

  if (!project) {
    return (
      <div className='min-h-screen bg-gray-950 text-white'>
        <Header />
        <main className='container mx-auto px-4 py-24'>
          <div className='max-w-4xl mx-auto text-center'>
            <h1 className='text-4xl font-bold mb-4'>Project Not Found</h1>
            <p className='text-gray-400 mb-8'>
              This project doesn't exist or isn't public right now.
            </p>
            <Link
              to='/projects'
              className='inline-block px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700'
            >
              Back to Projects
            </Link>
          </div>
        </main>
        <Footer profile={profile} />
      </div>
    )
  }

  const artifacts = projectArtifacts(project)
  const facts = [
    { label: 'Role', value: project.role },
    { label: 'Timeline', value: project.timeline },
  ].filter((fact) => fact.value)

  return (
    <div className='min-h-screen bg-gray-950 text-white'>
      {isPreview && <PreviewBanner />}
      <Header />
      <main className='container mx-auto px-4 py-24'>
        <article className='max-w-4xl mx-auto'>
          <script
            type='application/ld+json'
            dangerouslySetInnerHTML={{ __html: structuredData(project) }}
          />
          <Link
            to='/projects'
            className='inline-block text-blue-400 hover:text-blue-300 mb-8'
          >
            ← All projects
          </Link>

          <h1 className='text-4xl md:text-5xl font-bold mb-4'>
            {project.title}
          </h1>
          <p className='text-xl text-gray-400 mb-8'>{project.description}</p>

          {facts.length > 0 && (
            <dl className='flex flex-wrap gap-x-12 gap-y-4 mb-10'>
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className='text-sm text-gray-500'>{fact.label}</dt>
                  <dd className='text-gray-200'>{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {project.image && (
            <img
              src={project.image.url}
              alt={project.image.alternativeText || project.title}
              className='w-full max-h-[32rem] object-cover rounded-lg mb-10'
            />
          )}

          {(artifacts.length > 0 || project.installCommand) && (
            <section className='mb-12'>
              <h2 className='text-2xl font-bold mb-4'>Explore</h2>
              {project.installCommand && (
                <pre className='bg-gray-900 border border-gray-800 rounded-lg p-4 mb-4 overflow-x-auto text-sm text-gray-200'>
                  <code>{project.installCommand}</code>
                </pre>
              )}
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                {artifacts.map((artifact) => {
                  const internal = artifact.href.startsWith('/')
                  return (
                    <a
                      key={`${artifact.label}-${artifact.href}`}
                      href={artifact.href}
                      {...(internal
                        ? {}
                        : { target: '_blank', rel: 'noopener noreferrer' })}
                      className='block p-4 bg-gray-900/50 border border-gray-800 rounded-lg hover:border-blue-500 transition-colors'
                    >
                      <span className='block font-medium text-white'>
                        {artifact.label}
                      </span>
                      <span className='block text-sm text-gray-400'>
                        {artifact.detail}
                      </span>
                    </a>
                  )
                })}
              </div>
            </section>
          )}

          {project.features && project.features.length > 0 && (
            <section className='mb-12'>
              <h2 className='text-2xl font-bold mb-4'>Highlights</h2>
              <ul className='list-disc pl-5 space-y-2 text-gray-300'>
                {project.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>
          )}

          {project.techStack?.length > 0 && (
            <section className='mb-12'>
              <h2 className='text-2xl font-bold mb-4'>Built with</h2>
              <div className='flex flex-wrap gap-2'>
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className='text-sm px-3 py-1 rounded bg-blue-900/30 text-blue-300'
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}

          <NewsletterSignup source='project' className='mb-12' />

          <div className='border-t border-gray-800 pt-8'>
            <a
              href='/#contact'
              className='inline-block px-6 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors'
            >
              Get in touch about this project
            </a>
          </div>
        </article>
      </main>
      <Footer profile={profile} />
    </div>
  )
}
