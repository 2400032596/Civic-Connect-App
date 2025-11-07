import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Issue, Response } from '../../lib/supabase';
import { Calendar, MapPin, Tag, MessageSquare } from 'lucide-react';

export default function MyIssues() {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [responses, setResponses] = useState<Record<string, Response[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);

  useEffect(() => {
    fetchIssues();
  }, [user]);

  const fetchIssues = async () => {
    try {
      const { data: issuesData, error: issuesError } = await supabase
        .from('issues')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (issuesError) throw issuesError;
      setIssues(issuesData || []);

      if (issuesData && issuesData.length > 0) {
        const issueIds = issuesData.map((issue) => issue.id);
        const { data: responsesData } = await supabase
          .from('responses')
          .select('*, users(full_name)')
          .in('issue_id', issueIds)
          .order('created_at', { ascending: false });

        if (responsesData) {
          const groupedResponses: Record<string, Response[]> = {};
          responsesData.forEach((response) => {
            if (!groupedResponses[response.issue_id]) {
              groupedResponses[response.issue_id] = [];
            }
            groupedResponses[response.issue_id].push(response);
          });
          setResponses(groupedResponses);
        }
      }
    } catch (error) {
      console.error('Error fetching issues:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-gray-100 text-gray-800';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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
      <h2 className="text-3xl font-bold text-gray-900 mb-6">My Issues</h2>

      {issues.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500">You haven't submitted any issues yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {issues.map((issue) => (
            <div key={issue.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{issue.title}</h3>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Tag className="w-4 h-4" />
                        <span>{issue.category}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{issue.location}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(issue.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                      issue.status
                    )}`}
                  >
                    {formatStatus(issue.status)}
                  </span>
                </div>

                <p className="text-gray-700 mb-4">{issue.description}</p>

                {!issue.is_approved && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                    <p className="text-yellow-800 text-sm">
                      This issue is pending moderator approval.
                    </p>
                  </div>
                )}

                {responses[issue.id] && responses[issue.id].length > 0 && (
                  <div className="mt-4">
                    <button
                      onClick={() =>
                        setSelectedIssue(selectedIssue === issue.id ? null : issue.id)
                      }
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-medium"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>
                        {responses[issue.id].length}{' '}
                        {responses[issue.id].length === 1 ? 'Response' : 'Responses'}
                      </span>
                    </button>

                    {selectedIssue === issue.id && (
                      <div className="mt-4 space-y-3">
                        {responses[issue.id].map((response) => (
                          <div
                            key={response.id}
                            className={`border rounded-lg p-4 ${
                              response.is_public
                                ? 'border-blue-200 bg-blue-50'
                                : 'border-gray-200 bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-gray-900">
                                {response.users?.full_name}
                              </span>
                              <div className="flex items-center space-x-2">
                                {!response.is_public && (
                                  <span className="text-xs bg-gray-600 text-white px-2 py-1 rounded">
                                    Private
                                  </span>
                                )}
                                <span className="text-sm text-gray-500">
                                  {formatDate(response.created_at)}
                                </span>
                              </div>
                            </div>
                            <p className="text-gray-700">{response.content}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
