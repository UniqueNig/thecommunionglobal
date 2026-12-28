import Give from '@/components/views/Give';
import { church } from '@/content/church';

export const metadata = {
  title: 'Give',
  description: `Give your tithe, offering or partnership to ${church.name} online, safely through Paystack, or by bank transfer.`,
  alternates: { canonical: '/give/' },
};

export default function Page() {
  return <Give />;
}
