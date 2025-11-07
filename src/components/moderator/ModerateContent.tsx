import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Issue, Response, Announcement } from '../../lib/supabase';
import { Check, X, Calendar, User } from 'lucide-react';

type ContentType = 'issues' | 'responses' | 'announcements';

interface ModerateContentProps {
  type: ContentType;
}

export default function ModerateContent({ type }: ModerateContentProps) {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionReason, setActionReason] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchContent();
  }, [type]);

  const fetchContent = async () => {
    setLoading(true);
    try {
      let query;
      let data;

      if (type === 'issues') {
        const result = await supabase
          .from('issues')
          .select('*, users(full_name, email)')
          .eq('is_approved', false)
          .order('created_at', { ascending: false });
        data = result.data;
      } else if (type === 'responses') {
        const result = await supabase
          .from('responses')
          .select('*, users(full_name, email), issues(title)')
          .eq('is_approved', false)
          .order('created_at', { ascending: false });
        data = result.data;
      } else {
        const result = await supabase
          .from('announcements')
          .select('*, users(full_name, email)')
          .eq('is_approved', false)
          .order('created_at', { ascending: false });
        data = result.data;
      }

      setItems(data || []);
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModeration = async (itemId: string, action: 'approved' | 'rejected') => {
    try {
      const reason = actionReason[itemId] || '';

      if (action === 'rejected' && !reason) {
        alert('Please provide a reason for rejection.');
        return;
      }

      const updateData = {
        is_approved: action === 'approved',
      };

      const { error: updateError } = await supabase
        .from(type)
        .update(updateData)
        .eq('id', itemId);

      if (updateError) throw updateError;

      const { error: logError } = await supabase.from('moderation_actions').insert([
        {
          moderator_id: user?.id,
          content_type: type.slice(0, -1) as 'issue' | 'response' | 'announcement',
          content_id: itemId,
          action,
          reason: reason || null,
        },
      ]);

      if (logError) throw logError;

      setItems(items.filter((item) => item.id !== itemId));
      setActionReason((prev) => {
        const updated = { ...prev };
        delete updated[itemId];
        return updated;
      });
    } catch (error) {
      console.error('Error moderating content:', error);
      alert('Failed to moderate content. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTitle = () => {
    switch (type) {
      case 'issues':
        return 'Moderate Issues';
      case 'responses':
        return 'Moderate Responses';
      case 'announcements':
        return 'Moderate Announcements';
    }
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
      <h2 className="text-3xl font-bold text-gray-900 mb-6">{getTitle()}</h2>

      {items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">No pending {type} to moderate.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {type === 'issues' && (item as Issue).title}
                    {type === 'responses' && `Response to: ${item.issues?.title}`}
                    {type === 'announcements' && (item as Announcement).title}
                  </h3>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                    Pending Review
                  </span>
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  <div className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>{item.users?.full_name}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                </div>

                {type === 'issues' && (
                  <div className="space-y-2 text-gray-700">
                    <p><strong>Category:</strong> {(item as Issue).category}</p>
                    <p><strong>Location:</strong> {(item as Issue).location}</p>
                    <p><strong>Description:</strong> {(item as Issue).description}</p>
                  </div>
                )}

                {type === 'responses' && (
                  <div className="space-y-2 text-gray-700">
                    <p><strong>Visibility:</strong> {(item as Response).is_public ? 'Public' : 'Private'}</p>
                    <p><strong>Content:</strong> {(item as Response).content}</p>
                  </div>
                )}

                {type === 'announcements' && (
                  <div className="text-gray-700">
                    <p>{(item as Announcement).content}</p>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="mb-3">
                  <label
                    htmlFor={`reason-${item.id}`}
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Rejection Reason (required if rejecting)
                  </label>
                  <input
                    id={`reason-${item.id}`}
                    type="text"
                    value={actionReason[item.id] || ''}
                    onChange={(e) =>
                      setActionReason({ ...actionReason, [item.id]: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="E.g., Contains inappropriate language, Off-topic, etc."
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleModeration(item.id, 'approved')}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleModeration(item.id, 'rejected')}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
