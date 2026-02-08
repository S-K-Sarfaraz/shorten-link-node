"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Link as LinkIcon, Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function Hero() {
  const { data: session } = useSession();
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    if (!session) {
        router.push('/login');
        return;
    }
    
    setLoading(true);
    setError('');
    setShortUrl('');

    try {
      // @ts-ignore
      const token = session.accessToken;
      const res = await api.post('/urls', { originalUrl: url }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Use the backend response. Assuming backend returns the full object.
      // We need to construct the short link. API_BASE_URL (backend) or Frontend URL + /code?
      // Since we have a redirect route on backend at root, we can use that if they are on same domain or specific short domain.
      // But here backend is on 4000. Frontend on 3000.
      // If we want to use the backend redirector: http://localhost:4000/slug
      // If we want frontend middleware redirector: http://localhost:3000/slug (need to impl middleware)
      // I'll point to backend for now as per plan "Redirection Logic" on backend.
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:4000';
      setShortUrl(`${baseUrl}/${res.data.shortCode}`);
      
    } catch (err) {
      setError('Failed to shorten URL. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden bg-background pt-16 pb-32 space-y-24">
      <div className="relative">
        <div className="lg:mx-auto lg:grid lg:max-w-7xl lg:grid-flow-col-dense lg:grid-cols-2 lg:gap-24 lg:px-8">
          <div className="mx-auto max-w-xl px-6 lg:mx-0 lg:max-w-none lg:py-16 lg:px-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
                  <LinkIcon className="h-8 w-8 text-primary-foreground" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-primary tracking-wide uppercase">Easy & Fast</span>
              </div>
              
              <div className="mt-6">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl"
                >
                  Shorten Your Links <br />
                  <span className="text-primary">Expand Your Reach</span>
                </motion.h1>
                <p className="mt-4 text-lg text-muted-foreground">
                  ShortLink is the modern URL shortener that helps you track, manage, and optimize your links with ease.
                </p>
                
                <div className="mt-8">
                  <form onSubmit={handleSubmit} className="sm:flex">
                    <label htmlFor="url" className="sr-only">URL</label>
                    <input
                      type="url"
                      name="url"
                      id="url"
                      required
                      className="block w-full rounded-md border-input py-3 px-4 shadow-sm focus:border-ring focus:ring-ring sm:text-sm border outline-none transition-all bg-card text-foreground placeholder:text-muted-foreground"
                      placeholder="Paste your long URL here..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                    <div className="mt-3 sm:mt-0 sm:ml-3">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full items-center justify-center rounded-md border border-transparent bg-primary px-8 py-3 text-base font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                      >
                        {loading ? 'Shortening...' : 'Shorten'}
                        {!loading && <ArrowRight className="ml-2 h-4 w-4" />}
                      </button>
                    </div>
                  </form>
                  {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
                </div>

                {shortUrl && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-6 p-4 bg-muted/50 rounded-lg border border-border flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Sparkles className="h-5 w-5 text-primary flex-shrink-0" />
                      <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-medium truncate hover:underline">
                        {shortUrl}
                      </a>
                    </div>
                    <button 
                      onClick={() => navigator.clipboard.writeText(shortUrl)}
                      className="text-sm text-foreground hover:text-primary font-semibold px-3 py-1 rounded hover:bg-muted transition-colors"
                    >
                      Copy
                    </button>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
          <div className="mt-12 sm:mt-16 lg:mt-0 lg:flex items-center justify-center">
            <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
              <div className="relative block w-full rounded-2xl bg-gradient-to-tr from-indigo-100 to-purple-100 dark:from-indigo-900/20 dark:to-purple-900/20 p-8 sm:p-12 shadow-xl ring-1 ring-border">
                 {/* Illustration/Abstract placeholder */}
                 <div className="space-y-6">
                    <div className="h-4 bg-background/60 rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-background/60 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-background/60 rounded w-5/6 animate-pulse"></div>
                    <div className="h-32 bg-background/80 rounded-lg shadow-sm border border-border flex items-center justify-center text-muted-foreground font-medium">
                        Analytics Preview
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
