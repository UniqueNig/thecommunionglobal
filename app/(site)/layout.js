import SiteEnd from '@/components/Footer';

// Every page of the website ends with the footer. The admin (app/admin) has its own frame.
export default function SiteLayout({ children }) {
  return (
    <>
      {children}
      <SiteEnd />
    </>
  );
}
