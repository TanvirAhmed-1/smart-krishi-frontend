import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'আমার খামার ও হিসাব',
  robots: { index: false, follow: false },
};

export default function FarmsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
