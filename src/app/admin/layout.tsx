import type { Metadata } from 'next';
import AdminShellClient from './_components/AdminShellClient';

export const metadata: Metadata = {
  title: 'অ্যাডমিন কন্ট্রোল প্যানেল',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShellClient>{children}</AdminShellClient>;
}
