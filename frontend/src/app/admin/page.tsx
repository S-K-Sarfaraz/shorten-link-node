"use client";

import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface LinkItem {
    id: string;
    originalUrl: string;
    shortCode: string;
    clicks: number;
    createdAt: string;
    userId: string;
}

export default function AdminPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [links, setLinks] = useState<LinkItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'loading') return;
        if (!session) {
            router.push('/login');
            return;
        }

        // Basic role check simulation (in real app, check session.user.role)
        // Here we just fetch all links if we are "admin" (simulated by just hitting the endpoint which should be protected)
        
        const fetchAllLinks = async () => {
            try {
                 // @ts-ignore
                const token = session.accessToken;
                // We need an admin endpoint. For now, we reuse the user links one but imagine it returns all.
                // Or we create a specific admin endpoint. Let's create a specific one in backend next.
                const res = await api.get('/admin/urls', {
                     headers: { Authorization: `Bearer ${token}` }
                });
                setLinks(res.data);
            } catch (error) {
                console.error('Failed to fetch admin links', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAllLinks();
    }, [session, status, router]);

    return (
        <div className="min-h-screen bg-muted/30">
            <Navbar />
            <div className="py-10">
                <header>
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground">Admin Dashboard</h1>
                    </div>
                </header>
                <main>
                    <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                        <div className="px-4 py-8 sm:px-0">
                            <div className="bg-card shadow sm:rounded-lg overflow-hidden border border-border">
                                <div className="px-4 py-5 sm:px-6">
                                    <h3 className="text-base font-semibold leading-6 text-card-foreground">All System Links</h3>
                                </div>
                                <div className="border-t border-border">
                                    {loading ? (
                                        <div className="p-4 text-center text-muted-foreground">Loading...</div>
                                    ) : (
                                        <ul role="list" className="divide-y divide-border">
                                            {links.map((link) => (
                                                <li key={link.id} className="px-4 py-4 sm:px-6 hover:bg-muted/50 transition-colors">
                                                    <div className="flex items-center justify-between">
                                                        <div className="truncate max-w-md">
                                                            <p className="truncate text-sm font-medium text-primary">
                                                                {link.shortCode}
                                                            </p>
                                                            <p className="mt-1 truncate text-sm text-muted-foreground">{link.originalUrl}</p>
                                                        </div>
                                                        <div className="ml-2 flex flex-shrink-0 flex-col items-end gap-1">
                                                             <p className="text-xs text-muted-foreground">User: {link.userId}</p>
                                                            <p className="inline-flex rounded-full bg-success/10 px-2 text-xs font-semibold leading-5 text-success">
                                                                {link.clicks} clicks
                                                            </p>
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
