import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, FileText, MessageSquare, TrendingUp } from 'lucide-react';

interface Analytics {
  totalUsers: number;
  totalIssues: number;
  totalResponses: number;
  resolvedIssues: number;
  usersByRole: Record<string, number>;
  issuesByCategory: Record<string, number>;
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<Analytics>({
    totalUsers: 0,
    totalIssues: 0,
    totalResponses: 0,
    resolvedIssues: 0,
    usersByRole: {},
    issuesByCategory: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [usersRes, issuesRes, responsesRes] = await Promise.all([
        supabase.from('users').select('role'),
        supabase.from('issues').select('status, category'),
        supabase.from('responses').select('id', { count: 'exact' }),
      ]);

      const users = usersRes.data || [];
      const issues = issuesRes.data || [];

      const usersByRole: Record<string, number> = {};
      users.forEach((user) => {
        usersByRole[user.role] = (usersByRole[user.role] || 0) + 1;
      });

      const issuesByCategory: Record<string, number> = {};
      issues.forEach((issue) => {
        issuesByCategory[issue.category] = (issuesByCategory[issue.category] || 0) + 1;
      });

      setAnalytics({
        totalUsers: users.length,
        totalIssues: issues.length,
        totalResponses: responsesRes.count || 0,
        resolvedIssues: issues.filter((i) => i.status === 'resolved').length,
        usersByRole,
        issuesByCategory,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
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
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={Users}
          label="Total Users"
          value={analytics.totalUsers}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={FileText}
          label="Total Issues"
          value={analytics.totalIssues}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={MessageSquare}
          label="Total Responses"
          value={analytics.totalResponses}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={TrendingUp}
          label="Resolved Issues"
          value={analytics.resolvedIssues}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Users by Role</h3>
          <div className="space-y-3">
            {Object.entries(analytics.usersByRole).map(([role, count]) => (
              <div key={role} className="flex items-center justify-between">
                <span className="text-gray-700 capitalize">{role}</span>
                <span className="font-semibold text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Issues by Category</h3>
          <div className="space-y-3">
            {Object.entries(analytics.issuesByCategory).length > 0 ? (
              Object.entries(analytics.issuesByCategory)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 5)
                .map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-gray-700">{category}</span>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                ))
            ) : (
              <p className="text-gray-500">No issues yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Platform Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-gray-600 text-sm mb-1">Resolution Rate</p>
            <p className="text-2xl font-bold text-gray-900">
              {analytics.totalIssues > 0
                ? Math.round((analytics.resolvedIssues / analytics.totalIssues) * 100)
                : 0}
              %
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-600 text-sm mb-1">Avg Responses per Issue</p>
            <p className="text-2xl font-bold text-gray-900">
              {analytics.totalIssues > 0
                ? (analytics.totalResponses / analytics.totalIssues).toFixed(1)
                : '0.0'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-600 text-sm mb-1">Active Issues</p>
            <p className="text-2xl font-bold text-gray-900">
              {analytics.totalIssues - analytics.resolvedIssues}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
