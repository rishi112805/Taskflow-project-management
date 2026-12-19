
import { useEffect, useState } from 'react';
import { Plus, FolderKanban, Pencil, Trash2, X } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const emptyForm = {
  name: '',
  description: '',
  status: 'Active',
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data.projects || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreateForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
    setShowForm(true);
  };

  const openEditForm = (project) => {
    setForm({
      name: project.name,
      description: project.description || '',
      status: project.status,
    });
    setEditingId(project._id);
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, form);
      } else {
        await api.post('/projects', form);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save project.');
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project and its tasks?'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/projects/${id}`);
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete project.');
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
            <p className="mt-2 text-slate-500">
              Create and manage your workspace projects.
            </p>
          </div>

          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            <Plus size={19} />
            New Project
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
                {editingId ? 'Edit Project' : 'Create New Project'}
              </h2>

              <button onClick={() => setShowForm(false)} aria-label="Close form">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Project Name
                </label>
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                  placeholder="Enter project name"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  maxLength={2000}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                  rows="3"
                  placeholder="Describe your project"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                >
                  <option value="Active">Active</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
              >
                {editingId ? 'Save Changes' : 'Create Project'}
              </button>
            </form>
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <FolderKanban className="mx-auto mb-3 text-slate-400" size={40} />
            <h2 className="font-semibold">No projects yet</h2>
            <p className="mt-1 text-sm text-slate-500">
              Create your first project to get started.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project._id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                      <FolderKanban size={22} />
                    </div>
                    <div>
                      <h2 className="font-semibold text-slate-900">
                        {project.name}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {project.members?.length || 0} members
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                    {project.status}
                  </span>
                </div>

                <p className="my-5 min-h-10 text-sm text-slate-600">
                  {project.description || 'No description provided.'}
                </p>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => openEditForm(project)}
                    className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(project._id)}
                    className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
