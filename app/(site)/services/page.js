import Services from '@/components/views/Services';
import { church } from '@/content/church';

export const metadata = {
  title: 'Services and events',
  description: `Service times, what to expect on your first visit, and upcoming events at ${church.name}.`,
  alternates: { canonical: '/services/' },
};

export default function Page() {
  return <Services />;
}
