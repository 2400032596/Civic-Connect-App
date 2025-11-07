import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AlertCircle, CheckCircle, Clock, FileText } from 'lucide-react';

interface Stats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export default function PoliticianDashboard() {
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data: issues, error } = await supabase
        .from('issues')
        .select('status')
        .eq('is_approved', true);

      if (error) throw error;

      const stats: Stats = {
        total: issues?.length || 0,
        pending: issues?.filter((i) => i.status === 'submitted').length || 0,
        inProgress: issues?.filter((i) => i.status === 'in_progress' || i.status === 'under_review').length || 0,
        resolved: issues?.filter((i) => i.status === 'resolved').length || 0,
      };

      setStats(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-8 h-8" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={FileText}
          label="Total Issues"
          value={stats.total}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={AlertCircle}
          label="Pending"
          value={stats.pending}
          color="bg-yellow-100 text-yellow-600"
        />
        <StatCard
          icon={Clock}
          label="In Progress"
          value={stats.inProgress}
          color="bg-orange-100 text-orange-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Resolved"
          value={stats.resolved}
          color="bg-green-100 text-green-600"
        />
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="space-y-3">
          <p className="text-gray-600">
            View and respond to citizen-reported issues, update issue statuses, and post announcements
            to keep your constituents informed.
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            <span className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
              👈 Use the sidebar to navigate
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
