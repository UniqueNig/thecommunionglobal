import './admin.css';

export const metadata = { title: 'Admin', description: 'For the church team.', alternates: { canonical: null }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return children;
}
