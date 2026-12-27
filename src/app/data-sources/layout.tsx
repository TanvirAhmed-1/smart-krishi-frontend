import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ডাটা সোর্স ও যাচাই স্ট্যাটাস',
  robots: { index: false, follow: false },
};

export default function DataSourcesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
