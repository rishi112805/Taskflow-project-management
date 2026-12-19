
import { useEffect, useState } from 'react';
import { Users, UserPlus, Trash2 } from 'lucide-react';

import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

export default function Team() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadProjects = async () => {
    try {
      const response = await api.get('/projects');
      const projectList = response.data.projects || [];

      setProjects(projectList);

      if (projectList.length > 0) {
        setSelectedProject((current) => current || projectList[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  };

  const loadMembers = async (projectId) => {
    if (!projectId) {
      setMembers([]);
      return;
    }

    try {
      const response = await api.get(`/team/${projectId}`);
      setMembers(response.data.members || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load team members.');
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    loadMembers(selectedProject);
  }, [selectedProject]);

  const addMember = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const response = await api.post(`/team/${selectedProject}`, {
        email: email.trim(),
      });

      setMessage(response.data.message);
      setEmail('');
      await loadMembers(selectedProject);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add member.');
    }
  };

  const removeMember = async (memberId) => {
    if (!window.confirm('Remove this member from the project?')) return;

    setError('');
    setMessage('');

    try {
      const response = await api.delete(
        `/team/${selectedProject}/${memberId}`
      );

      setMessage(response.data.message);
      await loadMembers(selectedProject);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove member.');
    }
  };

  const currentProject = projects.find(
    (project) => project._id === selectedProject
  );

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Team Management</h1>
          <p className="mt-2 text-slate-500">
            Manage the members of your projects.
          </p>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-5 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {loading ? (
          <p>Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="rounded-xl bg-white p-8 text-slate-500">
            Create a project before managing team members.
          </p>
        ) : (
          <>
            <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6">
              <label className="mb-2 block font-medium">Select Project</label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 md:max-w-md"
              >
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>

              <p className="mt-3 text-sm text-slate-500">
                Managing team for: {currentProject?.name}
              </p>
            </section>

            <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold">Add Team Member</h2>

              <form
                onSubmit={addMember}
                className="flex flex-col gap-3 md:flex-row"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter registered user's email"
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-3"
                />

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                >
                  <UserPlus size={18} />
                  Add Member
                </button>
              </form>

              <p className="mt-2 text-xs text-slate-500">
                Only registered TaskFlow users can be added.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center gap-3">
                <Users className="text-blue-600" size={22} />
                <h2 className="text-lg font-semibold">
                  Team Members ({members.length})
                </h2>
              </div>

              {members.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No team members found.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {members.map((member) => (
                    <div
                      key={member._id}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {member.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {member.email}
                        </p>
                      </div>

                      <button
                        onClick={() => removeMember(member._id)}
                        className="flex items-center gap-2 text-sm text-red-600 hover:text-red-800"
                        title="Remove member"
                      >
                        <Trash2 size={17} />
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
