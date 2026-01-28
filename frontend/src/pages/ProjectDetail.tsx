import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, MessageSquare, FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';

interface Project {
  id: string;
  title: string;
  description: string | null;
  status: string;
  consultations: any[];
  files: any[];
  updates: any[];
  createdAt: string;
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: project, isLoading } = useQuery<Project>(
    ['project', id],
    async () => {
      const res = await api.get(`/projects/${id}`);
      return res.data;
    }
  );

  const statusColors: Record<string, string> = {
    SUBMITTED: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    UNDER_REVIEW: 'bg-blue-100 text-blue-800 border-blue-300',
    BUILDING: 'bg-purple-100 text-purple-800 border-purple-300',
    LIVE: 'bg-green-100 text-green-800 border-green-300',
    MAINTENANCE: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  const statusIcons: Record<string, any> = {
    SUBMITTED: Clock,
    UNDER_REVIEW: AlertCircle,
    BUILDING: Clock,
    LIVE: CheckCircle,
    MAINTENANCE: AlertCircle,
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading project...</div>;
  }

  if (!project) {
    return <div className="text-center py-12">Project not found</div>;
  }

  const StatusIcon = statusIcons[project.status] || Clock;
  const hasConsultation = project.consultations && project.consultations.length > 0;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/projects"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{project.title}</h1>
              {project.description && (
                <p className="mt-1 text-sm text-gray-500">{project.description}</p>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <StatusIcon className="w-5 h-5" />
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${
                  statusColors[project.status] || statusColors.SUBMITTED
                }`}
              >
                {project.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        <div className="px-4 py-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {/* Consultation Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-medium text-gray-900">Consultation</h2>
                  {!hasConsultation && project.status === 'SUBMITTED' && (
                    <Link
                      to={`/projects/${id}/consultation`}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      Start Consultation
                    </Link>
                  )}
                </div>
                {hasConsultation ? (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">
                      Consultation completed with {project.consultations.length} step(s)
                    </p>
                    <Link
                      to={`/projects/${id}/consultation`}
                      className="mt-2 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                    >
                      View Details →
                    </Link>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-800">
                      No consultation data yet. Start the consultation process to provide project requirements.
                    </p>
                  </div>
                )}
              </div>

              {/* Project Updates */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Project Updates</h2>
                {project.updates && project.updates.length > 0 ? (
                  <div className="space-y-4">
                    {project.updates.map((update: any) => (
                      <div key={update.id} className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-sm font-medium text-gray-900">{update.title}</h3>
                            <p className="mt-1 text-sm text-gray-600">{update.message}</p>
                            <p className="mt-2 text-xs text-gray-500">
                              {new Date(update.createdAt).toLocaleString()}
                              {update.isSystemGenerated && (
                                <span className="ml-2 text-blue-600">(System Generated)</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">No updates yet.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Files Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-medium text-gray-900">Files</h2>
                  <button className="text-sm text-blue-600 hover:text-blue-800">
                    <Upload className="w-4 h-4" />
                  </button>
                </div>
                {project.files && project.files.length > 0 ? (
                  <div className="space-y-2">
                    {project.files.map((file: any) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200"
                      >
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-700 truncate">{file.originalName}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {(file.size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">No files uploaded yet.</p>
                  </div>
                )}
              </div>

              {/* Project Info */}
              <div>
                <h2 className="text-lg font-medium text-gray-900 mb-4">Project Info</h2>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Created</dt>
                    <dd className="text-sm text-gray-900">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Status</dt>
                    <dd className="text-sm text-gray-900">{project.status.replace('_', ' ')}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
