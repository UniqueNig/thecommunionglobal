import Sermons from '@/components/views/Sermons';
import { church } from '@/content/church';

export const metadata = {
  title: 'Sermons',
  description: `Watch and listen to messages from ${church.pastor.name} and ${church.name}.`,
  alternates: { canonical: '/sermons/' },
};

export default function Page() {
  return <Sermons />;
}
