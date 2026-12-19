
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, ListTodo } from 'lucide-react';

import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const initialForm = {
  title: '',
  description: '',
  project: '',
  priority: 'Medium',
  status: 'To Do',
  dueDate: '',
};

export default function Tasks() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = async () => {
    setLoading(true);
    setError('');

    try {
      const projectResponse = await api.get('/projects');
      const projectList = projectResponse.data.projects || [];
      setProjects(projectList);

      const responses = await Promise.all(
        projectList.map((project) =>
          api.get(`/tasks/project/${project._id}`)
        )
      );

      const allTasks = responses.flatMap(
        (response) => response.data.tasks || []
      );

      setTasks(allTasks);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const openCreateForm = () => {
    setForm({
      ...initialForm,
      project: projects[0]?._id || '',
    });
    setEditingId(null);
    setError('');
    setShowForm(true);
  };

  const openEditForm = (task) => {
    setForm({
      title: task.title,
      description: task.description || '',
      project: task.project,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : '',
    });

    setEditingId(task._id);
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const payload = {
        ...form,
        dueDate: form.dueDate || null,
      };

      if (editingId) {
        await api.put(`/tasks/${editingId}`, payload);
      } else {
        await api.post('/tasks', payload);
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save task.');
    }
  };

  const updateStatus = async (task, status) => {
    try {
      await api.put(`/tasks/${task._id}`, { status });
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update status.');
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await api.delete(`/tasks/${id}`);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete task.');
    }
  };

  const priorityColors = {
    Low: 'bg-slate-100 text-slate-700',
    Medium: 'bg-blue-100 text-blue-700',
    High: 'bg-orange-100 text-orange-700',
    Urgent: 'bg-red-100 text-red-700',
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Tasks</h1>
            <p className="mt-2 text-slate-500">
              Manage tasks across all your projects.
            </p>
          </div>

          <button
            onClick={openCreateForm}
            disabled={projects.length === 0}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={19} />
            New Task
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {showForm && (
          <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">
                {editingId ? 'Edit Task' : 'Create New Task'}
              </h2>

              <button onClick={() => setShowForm(false)} aria-label="Close form">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium">Task Title</label>
                <input
                  required
                  maxLength={150}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                  placeholder="Enter task title"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                  rows="3"
                  placeholder="Describe the task"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Project</label>
                <select
                  required
                  value={form.project}
                  onChange={(e) => setForm({ ...form, project: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                >
                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                >
                  <option>To Do</option>
                  <option>In Progress</option>
                  <option>Review</option>
                  <option>Completed</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                />
              </div>

              <div className="flex gap-3 md:col-span-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                >
                  {editingId ? 'Save Changes' : 'Create Task'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 px-6 py-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <ListTodo className="mx-auto mb-3 text-slate-400" size={40} />
            <h2 className="font-semibold">No tasks yet</h2>
            <p className="mt-1 text-sm text-slate-500">
              Create your first task to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Task</th>
                  <th className="p-4">Project</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id} className="border-t border-slate-100">
                    <td className="p-4">
                      <p className="font-medium text-slate-900">{task.title}</p>
                      <p className="text-xs text-slate-500">
                        {task.description}
                      </p>
                    </td>

                    <td className="p-4 text-slate-600">
                      {projects.find((p) => p._id === task.project)?.name || 'Project'}
                    </td>

                    <td className="p-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${priorityColors[task.priority] || ''}`}>
                        {task.priority}
                      </span>
                    </td>

                    <td className="p-4">
                      <select
                        value={task.status}
                        onChange={(e) => updateStatus(task, e.target.value)}
                        className="rounded-md border border-slate-300 p-2"
                      >
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Review</option>
                        <option>Completed</option>
                      </select>
                    </td>

                    <td className="p-4 text-slate-600">
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : '—'}
                    </td>

                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => openEditForm(task)}
                          className="text-blue-600 hover:text-blue-800"
                          aria-label="Edit task"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => deleteTask(task._id)}
                          className="text-red-600 hover:text-red-800"
                          aria-label="Delete task"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
