"use client";

import Navbar from '@/components/Navbar';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface ClickData {
  id: string;
  timestamp: string;
  userAgent: string;
  ipAddress: string;
}

interface AnalyticsData {
  id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  analytics: ClickData[];
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const params = useParams(); // { shortCode: string }
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Process data for charts
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
        router.push('/login');
        return;
    }

    const fetchAnalytics = async () => {
        try {
            // @ts-ignore
            const token = session.accessToken;
            const shortCode = params?.shortCode;
            
            if (!shortCode) return;

            const res = await api.get(`/urls/${shortCode}/analytics`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(res.data);
            
            // Process clicks into daily counts
            const clicks = res.data.analytics || [];
            const clicksByDate = clicks.reduce((acc: any, click: ClickData) => {
                const date = new Date(click.timestamp).toLocaleDateString();
                acc[date] = (acc[date] || 0) + 1;
                return acc;
            }, {});

            const processedChartData = Object.keys(clicksByDate).map(date => ({
                date,
                count: clicksByDate[date]
            }));
            
            setChartData(processedChartData);

        } catch (error) {
            console.error('Failed to fetch analytics', error);
            setError('Failed to load analytics data.');
        } finally {
            setLoading(false);
        }
    };
    fetchAnalytics();
  }, [session, status, params, router]);

  if (loading) {
      return (
          <div className="min-h-screen bg-muted/30">
              <Navbar />
              <div className="flex justify-center items-center h-[calc(100vh-64px)]">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
          </div>
      );
  }

  if (error || !data) {
      return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-card p-8 rounded-lg shadow text-center border border-border">
                    <p className="text-destructive text-lg">{error || 'Analytics not found'}</p>
                </div>
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="py-10">
        <header>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-8">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground">
                Analytics for /{data.shortCode}
            </h1>
            <p className="mt-2 text-muted-foreground truncate">{data.originalUrl}</p>
          </div>
        </header>
        <main>
          <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-8">
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 px-4 sm:px-0">
                <div className="bg-card overflow-hidden shadow rounded-lg border border-border">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-muted-foreground truncate">Total Clicks</dt>
                        <dd className="mt-1 text-3xl font-semibold text-card-foreground">{data.clicks}</dd>
                    </div>
                </div>
                {/* Add more metric cards here if needed */}
            </div>

            {/* Charts */}
            <div className="bg-card shadow rounded-lg p-6 mx-4 sm:mx-0 border border-border">
                <h3 className="text-lg leading-6 font-medium text-card-foreground mb-4">Clicks Over Time</h3>
                <div className="h-80 w-full">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-muted-foreground">
                            No click data available yet
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Clicks Table */}
            <div className="bg-card shadow sm:rounded-lg mx-4 sm:mx-0 overflow-hidden border border-border">
                <div className="px-4 py-5 sm:px-6 border-b border-border">
                    <h3 className="text-lg leading-6 font-medium text-card-foreground">Recent Activity</h3>
                </div>
                <ul role="list" className="divide-y divide-border">
                    {data.analytics.map((click) => (
                        <li key={click.id} className="px-4 py-4 sm:px-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-card-foreground truncate">
                                    {click.ipAddress === 'unknown' ? 'Anoymous' : click.ipAddress}
                                </p>
                                <div className="ml-2 flex-shrink-0 flex text-sm text-muted-foreground">
                                    <p>{new Date(click.timestamp).toLocaleString()}</p>
                                </div>
                            </div>
                            <div className="mt-2 sm:flex sm:justify-between">
                                <div className="sm:flex">
                                    <p className="flex items-center text-sm text-muted-foreground">
                                        {click.userAgent}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
