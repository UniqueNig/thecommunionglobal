import About from '@/components/views/About';
import { church } from '@/content/church';

export const metadata = {
  title: 'About us',
  description: `The story, vision and beliefs of ${church.name}, and the leaders who serve with ${church.pastor.name}.`,
  alternates: { canonical: '/about/' },
};

export default function Page() {
  return <About />;
}
