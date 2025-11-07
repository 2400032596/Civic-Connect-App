import { useEffect, useState } from 'react';
import { supabase, Announcement } from '../../lib/supabase';
import { Megaphone, Calendar } from 'lucide-react';

export default function CitizenDashboard() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*, users(full_name)')
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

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

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold text-blue-900 mb-2">Welcome to CivicConnect</h3>
        <p className="text-blue-700">
          Report issues in your community, provide feedback on local policies, and stay updated with
          announcements from your elected officials.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Megaphone className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-900">Recent Announcements</h3>
        </div>

        {announcements.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No announcements yet.</p>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div
                key={announcement.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition"
              >
                <h4 className="font-semibold text-gray-900 mb-2">{announcement.title}</h4>
                <p className="text-gray-700 mb-3">{announcement.content}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className="font-medium">{announcement.users?.full_name}</span>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(announcement.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
