import SiteEnd from '@/components/Footer';
import NotFound from '@/components/views/NotFound';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function Page() {
  return (
    <>
      <NotFound />
      <SiteEnd />
    </>
  );
}
