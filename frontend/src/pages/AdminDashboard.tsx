import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';
import { Users, FolderKanban, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api/client';
import ProtectedRoute from '../components/ProtectedRoute';

interface Project {
  id: string;
  title: string;
  status: string;
  user: {
    name: string;
    email: string;
  };
  createdAt: string;
}

interface Stats {
  totalProjects: number;
  projectsByStatus: Record<string, number>;
  totalUsers: number;
  pendingReviews: number;
}

function AdminDashboardContent() {
  const queryClient = useQueryClient();

  const { data: stats } = useQuery<Stats>('admin-stats', async () => {
    const res = await api.get('/admin/stats');
    return res.data;
  });

  const { data: projects } = useQuery<Project[]>('all-projects', async () => {
    const res = await api.get('/projects');
    return res.data;
  });

  const updateStatus = useMutation(
    async ({ projectId, status }: { projectId: string; status: string }) => {
      const res = await api.patch(`/projects/${projectId}/status`, { status });
      return res.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('all-projects');
        queryClient.invalidateQueries('admin-stats');
      },
    }
  );

  const statusColors: Record<string, string> = {
    SUBMITTED: 'bg-yellow-100 text-yellow-800',
    UNDER_REVIEW: 'bg-blue-100 text-blue-800',
    BUILDING: 'bg-purple-100 text-purple-800',
    LIVE: 'bg-green-100 text-green-800',
    MAINTENANCE: 'bg-gray-100 text-gray-800',
  };

  const pendingProjects = projects?.filter(
    (p) => p.status === 'SUBMITTED' || p.status === 'UNDER_REVIEW'
  ) || [];

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage projects, review submissions, and track platform statistics.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FolderKanban className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Projects</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats?.totalProjects || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Pending Reviews</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats?.pendingReviews || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Live Projects</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats?.projectsByStatus?.LIVE || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats?.totalUsers || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pending Reviews */}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Pending Reviews</h2>
        {pendingProjects.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">All caught up!</h3>
            <p className="mt-1 text-sm text-gray-500">No projects pending review.</p>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {pendingProjects.map((project) => (
                <li key={project.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Link
                          to={`/projects/${project.id}`}
                          className="text-sm font-medium text-blue-600 hover:text-blue-900"
                        >
                          {project.title}
                        </Link>
                        <p className="mt-1 text-sm text-gray-500">
                          Submitted by {project.user.name} ({project.user.email})
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {new Date(project.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                            statusColors[project.status] || statusColors.SUBMITTED
                          }`}
                        >
                          {project.status.replace('_', ' ')}
                        </span>
                        <select
                          value={project.status}
                          onChange={(e) =>
                            updateStatus.mutate({ projectId: project.id, status: e.target.value })
                          }
                          className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="SUBMITTED">Submitted</option>
                          <option value="UNDER_REVIEW">Under Review</option>
                          <option value="BUILDING">Building</option>
                          <option value="LIVE">Live</option>
                          <option value="MAINTENANCE">Maintenance</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* All Projects */}
      <div className="mt-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">All Projects</h2>
        {projects && projects.length > 0 ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {projects.map((project) => (
                <li key={project.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Link
                          to={`/projects/${project.id}`}
                          className="text-sm font-medium text-blue-600 hover:text-blue-900"
                        >
                          {project.title}
                        </Link>
                        <p className="mt-1 text-sm text-gray-500">
                          {project.user.name} ({project.user.email})
                        </p>
                      </div>
                      <span
                        className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                          statusColors[project.status] || statusColors.SUBMITTED
                        }`}
                      >
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <FolderKanban className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No projects</h3>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
