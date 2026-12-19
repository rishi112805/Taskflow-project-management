
import { useEffect, useState } from 'react';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  ListTodo,
} from 'lucide-react';

import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [projectResponse] = await Promise.all([
          api.get('/projects'),
        ]);

        const projectList = projectResponse.data.projects || [];
        setProjects(projectList);

        const taskResponses = await Promise.all(
          projectList.map((project) =>
            api.get(`/tasks/project/${project._id}`)
          )
        );

        setTasks(
          taskResponses.flatMap((response) => response.data.tasks || [])
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load dashboard.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed'
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== 'Completed'
  ).length;

  const stats = [
    {
      title: 'Total Projects',
      value: projects.length,
      icon: FolderKanban,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Total Tasks',
      value: tasks.length,
      icon: ListTodo,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Completed Tasks',
      value: completedTasks,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Pending Tasks',
      value: pendingTasks,
      icon: Clock,
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Overview of your projects and tasks.
          </p>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading dashboard...</p>
        ) : error ? (
          <p className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-500">
                        {stat.title}
                      </p>
                      <div className={`rounded-lg p-3 ${stat.color}`}>
                        <Icon size={21} />
                      </div>
                    </div>

                    <p className="mt-4 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="mb-5 text-lg font-semibold">
                  Recent Projects
                </h2>

                {projects.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No projects created yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {projects.slice(0, 5).map((project) => (
                      <div
                        key={project._id}
                        className="flex items-center justify-between border-b border-slate-100 pb-3"
                      >
                        <div>
                          <p className="font-medium text-slate-800">
                            {project.name}
                          </p>
                          <p className="text-sm text-slate-500">
                            {project.description || 'No description'}
                          </p>
                        </div>

                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                          {project.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="mb-5 text-lg font-semibold">
                  Recent Tasks
                </h2>

                {tasks.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No tasks created yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {tasks.slice(0, 5).map((task) => (
                      <div
                        key={task._id}
                        className="flex items-center justify-between border-b border-slate-100 pb-3"
                      >
                        <div>
                          <p className="font-medium text-slate-800">
                            {task.title}
                          </p>
                          <p className="text-sm text-slate-500">
                            Priority: {task.priority}
                          </p>
                        </div>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                          {task.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
