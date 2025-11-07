import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, AlertCircle, MessageSquare, Megaphone } from 'lucide-react';

interface Stats {
  pendingIssues: number;
  pendingResponses: number;
  pendingAnnouncements: number;
  totalActions: number;
}

export default function ModeratorDashboard() {
  const [stats, setStats] = useState<Stats>({
    pendingIssues: 0,
    pendingResponses: 0,
    pendingAnnouncements: 0,
    totalActions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [issuesRes, responsesRes, announcementsRes, actionsRes] = await Promise.all([
        supabase.from('issues').select('id', { count: 'exact' }).eq('is_approved', false),
        supabase.from('responses').select('id', { count: 'exact' }).eq('is_approved', false),
        supabase.from('announcements').select('id', { count: 'exact' }).eq('is_approved', false),
        supabase.from('moderation_actions').select('id', { count: 'exact' }),
      ]);

      setStats({
        pendingIssues: issuesRes.count || 0,
        pendingResponses: responsesRes.count || 0,
        pendingAnnouncements: announcementsRes.count || 0,
        totalActions: actionsRes.count || 0,
      });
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
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Moderation Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={AlertCircle}
          label="Pending Issues"
          value={stats.pendingIssues}
          color="bg-yellow-100 text-yellow-600"
        />
        <StatCard
          icon={MessageSquare}
          label="Pending Responses"
          value={stats.pendingResponses}
          color="bg-orange-100 text-orange-600"
        />
        <StatCard
          icon={Megaphone}
          label="Pending Announcements"
          value={stats.pendingAnnouncements}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={Shield}
          label="Total Actions"
          value={stats.totalActions}
          color="bg-blue-100 text-blue-600"
        />
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Moderation Guidelines</h3>
        <div className="space-y-3 text-gray-700">
          <p>
            As a moderator, your role is to ensure that all content on CivicConnect maintains
            high standards of civility and relevance.
          </p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>Review all submitted issues, responses, and announcements</li>
            <li>Approve content that is constructive and relevant</li>
            <li>Reject content that contains inappropriate language or misinformation</li>
            <li>Document reasons for rejection to help users understand guidelines</li>
            <li>Monitor user behavior and issue warnings when necessary</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
