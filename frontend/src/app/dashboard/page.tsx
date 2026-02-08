"use client";

import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useSession } from 'next-auth/react';

interface LinkItem {
    id: string;
    originalUrl: string;
    shortCode: string;
    clicks: number;
    createdAt: string;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) return; // Or redirect

    const fetchLinks = async () => {
        try {
            // @ts-ignore
            const token = session.accessToken;
            const res = await api.get('/urls', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLinks(res.data);
        } catch (error) {
            console.error('Failed to fetch links', error);
        } finally {
            setLoading(false);
        }
    };
    fetchLinks();
  }, [session, status]);

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="py-10">
        <header>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground">Dashboard</h1>
          </div>
        </header>
        <main>
          <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="px-4 py-8 sm:px-0">
              <div className="bg-card shadow sm:rounded-lg overflow-hidden border border-border">
                <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                    <h3 className="text-base font-semibold leading-6 text-card-foreground">Your Links</h3>
                    <Link href="/" className="text-sm bg-primary text-primary-foreground px-3 py-2 rounded-md hover:bg-primary/90">Create New</Link>
                </div>
                <div className="border-t border-border">
                    {loading ? (
                        <div className="p-4 text-center text-muted-foreground">Loading...</div>
                    ) : links.length === 0 ? (
                        <div className="p-4 text-center text-muted-foreground">No links created yet.</div>
                    ) : (
                    <ul role="list" className="divide-y divide-border">
                        {links.map((link) => (
                            <li key={link.id} className="px-4 py-4 sm:px-6 hover:bg-muted/50 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="truncate max-w-xs sm:max-w-md">
                                        <p className="truncate text-sm font-medium text-primary">
                                            {`${process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:4000'}/${link.shortCode}`}
                                        </p>
                                        <p className="mt-1 truncate text-sm text-muted-foreground">{link.originalUrl}</p>
                                    </div>
                                    <div className="ml-2 flex flex-shrink-0 flex-col items-end gap-1">
                                        <div className="flex items-center gap-2">
                                            <p className="inline-flex rounded-full bg-success/10 px-2 text-xs font-semibold leading-5 text-success">
                                                {link.clicks} clicks
                                            </p>
                                            <Link href={`/analytics/${link.shortCode}`} className="text-xs text-primary hover:underline">
                                                View Analytics
                                            </Link>
                                        </div>
                                        <p className="text-xs text-muted-foreground">{new Date(link.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                    )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
