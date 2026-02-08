"use client";

import Link from 'next/link';
// import { Button } from './ui/button'; // Placeholder for now, or use standard HTML button with classes
import { Link as LinkIcon } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
                <div className="bg-primary p-2 rounded-lg">
                <LinkIcon className="h-6 w-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-600">
                ShortLink
                </span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <Link href="/features" className="text-muted-foreground hover:text-foreground font-medium transition-colors">Features</Link>
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground font-medium transition-colors">Pricing</Link>
            <Link href="/analytics" className="text-muted-foreground hover:text-foreground font-medium transition-colors">Analytics</Link>
          </div>

          <div className="flex items-center gap-4">
            {session ? (
                <>
                    <Link href="/dashboard" className="text-muted-foreground hover:text-foreground font-medium bg-transparent">Dashboard</Link>
                    <button onClick={() => signOut()} className="px-4 py-2 rounded-full bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 shadow-sm">
                        Sign Out
                    </button>
                    {/* Add Admin Link for demo purposes */}
                    <Link href="/admin" className="px-4 py-2 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 shadow-sm shadow-indigo-500/20">
                        Admin
                    </Link>
                </>
            ) : (
                <>
                    <Link href="/login" className="text-muted-foreground hover:text-foreground font-medium bg-transparent">Log in</Link>
                    <a href="/signup" className="px-4 py-2 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 shadow-sm shadow-indigo-500/20">
                    Get Started
                    </a>
                </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
