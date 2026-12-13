import { useLocation } from 'react-router'

export default function PreviewBanner() {
  const { pathname } = useLocation()

  return (
    <div className='bg-yellow-500 text-gray-900 text-sm text-center py-2 px-4 font-medium'>
      Draft preview. Only you can see this version.{' '}
      <a
        href={`/preview/exit?url=${encodeURIComponent(pathname)}`}
        className='underline hover:no-underline'
      >
        Exit preview
      </a>
    </div>
  )
}
