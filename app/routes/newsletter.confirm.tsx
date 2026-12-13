import type { Route } from './+types/newsletter.confirm'
import Header from '../components/Header'
import Footer from '../components/Footer'
import NewsletterStatus, {
  type NewsletterStatusKind,
} from '../components/NewsletterStatus'
import { confirmSubscription } from '../lib/strapi'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Confirm subscription - David Emmanuel' },
    { name: 'robots', content: 'noindex' },
  ]
}

const tokenOf = (request: Request) =>
  new URL(request.url).searchParams.get('token') ?? ''

/** Only asks: email scanners open links, so opening one must not confirm. */
export async function loader({ request }: Route.LoaderArgs) {
  const state: NewsletterStatusKind = tokenOf(request) ? 'confirm' : 'invalid'
  return { state }
}

export async function action({ request }: Route.ActionArgs) {
  const result = await confirmSubscription(tokenOf(request))
  const state: NewsletterStatusKind = result.ok ? 'confirmed' : 'invalid'
  return { state }
}

export default function ConfirmSubscription({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  return (
    <div className='min-h-screen bg-gray-950 text-white'>
      <Header />
      <main className='container mx-auto px-4 pt-28 pb-20'>
        <div className='max-w-xl mx-auto'>
          <NewsletterStatus state={actionData?.state ?? loaderData.state} />
        </div>
      </main>
      <Footer />
    </div>
  )
}
