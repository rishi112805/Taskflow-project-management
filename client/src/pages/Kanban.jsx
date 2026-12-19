
import { useEffect, useState } from 'react';
import {
  DndContext,
  closestCorners,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

import api from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';

const columns = [
  { id: 'To Do', title: 'To Do' },
  { id: 'In Progress', title: 'In Progress' },
  { id: 'Review', title: 'Review' },
  { id: 'Completed', title: 'Completed' },
];

function TaskCard({ task }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColors = {
    Low: 'bg-slate-100 text-slate-700',
    Medium: 'bg-blue-100 text-blue-700',
    High: 'bg-orange-100 text-orange-700',
    Urgent: 'bg-red-100 text-red-700',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="mb-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-slate-800">{task.title}</h3>

        <button
          type="button"
          {...listeners}
          {...attributes}
          className="cursor-grab touch-none text-slate-400 hover:text-slate-700"
          aria-label={`Drag ${task.title}`}
        >
          <GripVertical size={18} />
        </button>
      </div>

      {task.description && (
        <p className="mt-2 text-sm text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            priorityColors[task.priority] || priorityColors.Medium
          }`}
        >
          {task.priority}
        </span>

        <span className="text-xs text-slate-400">
          {task.dueDate
            ? new Date(task.dueDate).toLocaleDateString()
            : 'No due date'}
        </span>
      </div>
    </div>
  );
}

function KanbanColumn({ column, tasks }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-96 rounded-xl p-4 transition ${
        isOver ? 'bg-blue-100' : 'bg-slate-100'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">
          {column.title}
        </h2>

        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600">
          {tasks.length}
        </span>
      </div>

      {tasks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-sm text-slate-400">
          Drop tasks here
        </p>
      ) : (
        tasks.map((task) => (
          <TaskCard key={task._id} task={task} />
        ))
      )}
    </div>
  );
}

export default function Kanban() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const projectResponse = await api.get('/projects');
        const projects = projectResponse.data.projects || [];

        const responses = await Promise.all(
          projects.map((project) =>
            api.get(`/tasks/project/${project._id}`)
          )
        );

        setTasks(
          responses.flatMap((response) => response.data.tasks || [])
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load tasks.');
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;

    const task = tasks.find((item) => item._id === active.id);
    const newStatus = columns.find(
      (column) => column.id === over.id
    )?.id;

    if (!task || !newStatus || task.status === newStatus) return;

    const previousTasks = tasks;

    setTasks((currentTasks) =>
      currentTasks.map((item) =>
        item._id === task._id
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      await api.put(`/tasks/${task._id}`, {
        status: newStatus,
      });
    } catch (err) {
      setTasks(previousTasks);
      setError(err.response?.data?.message || 'Unable to move task.');
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Kanban Board
          </h1>
          <p className="mt-2 text-slate-500">
            Drag tasks between columns to update their status.
          </p>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="text-slate-500">Loading board...</p>
        ) : (
          <DndContext
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {columns.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  tasks={tasks.filter(
                    (task) => task.status === column.id
                  )}
                />
              ))}
            </div>
          </DndContext>
        )}
      </div>
    </DashboardLayout>
  );
}
