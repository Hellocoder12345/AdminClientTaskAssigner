import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { ArrowLeft, Plus, Clock } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  dueDate: string;
  assignedTo?: { id: number; name: string };
}

interface Project {
  id: number;
  name: string;
  description: string;
  tasks: Task[];
}

interface User {
  id: number;
  name: string;
}

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  
  // New task form state
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [assignedToId, setAssignedToId] = useState('');

  useEffect(() => {
    fetchProject();
    if (isAdmin) fetchUsers();
  }, [id, isAdmin]);

  const fetchProject = async () => {
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data);
    } catch (error) {
      console.error('Failed to fetch project', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tasks', {
        title,
        description,
        dueDate,
        projectId: id,
        assignedToId: assignedToId || undefined
      });
      setShowCreate(false);
      setTitle('');
      setDescription('');
      setDueDate('');
      setAssignedToId('');
      fetchProject();
    } catch (error) {
      console.error('Failed to create task', error);
    }
  };

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchProject();
    } catch (error) {
      console.error('Failed to update task', error);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;
  if (!project) return <div style={{ padding: '20px' }}>Project not found</div>;

  return (
    <>
      <Navbar />
      <div className="container">
        <Link to="/projects" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '24px' }}>
          <ArrowLeft size={18} /> Back to Projects
        </Link>
        
        <div className="header">
          <div>
            <h1 style={{ marginBottom: '8px' }}>{project.name}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{project.description}</p>
          </div>
          {isAdmin && (
            <button onClick={() => setShowCreate(!showCreate)} className="btn btn-primary">
              <Plus size={18} /> Add Task
            </button>
          )}
        </div>

        {showCreate && (
          <div className="glass-card" style={{ marginBottom: '32px' }}>
            <h3 style={{ marginBottom: '16px' }}>Create New Task</h3>
            <form onSubmit={handleCreateTask}>
              <div className="input-group">
                <label>Task Title</label>
                <input type="text" className="input-field" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea className="input-field" value={description} onChange={e => setDescription(e.target.value)} rows={2}></textarea>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="input-group">
                  <label>Due Date</label>
                  <input type="date" className="input-field" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                </div>
                <div className="input-group">
                  <label>Assign To</label>
                  <select className="input-field" value={assignedToId} onChange={e => setAssignedToId(e.target.value)}>
                    <option value="">Unassigned</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary">Create Task</button>
                <button type="button" onClick={() => setShowCreate(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))' }}>
          {project.tasks.map(task => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';
            return (
              <div key={task.id} className="glass-card" style={{ border: isOverdue ? '1px solid rgba(239, 68, 68, 0.5)' : undefined }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0 }}>{task.title}</h3>
                  <span className={`badge ${task.status === 'TODO' ? 'badge-todo' : task.status === 'IN_PROGRESS' ? 'badge-progress' : 'badge-done'}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                {task.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '12px' }}>{task.description}</p>}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Assigned to: <strong style={{ color: 'var(--text-primary)' }}>{task.assignedTo?.name || 'Unassigned'}</strong>
                  </span>
                  {task.dueDate && (
                    <span style={{ color: isOverdue ? 'var(--danger-color)' : 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} /> {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
                
                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                  {task.status !== 'TODO' && (
                    <button onClick={() => updateTaskStatus(task.id, 'TODO')} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>To Do</button>
                  )}
                  {task.status !== 'IN_PROGRESS' && (
                    <button onClick={() => updateTaskStatus(task.id, 'IN_PROGRESS')} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>In Progress</button>
                  )}
                  {task.status !== 'DONE' && (
                    <button onClick={() => updateTaskStatus(task.id, 'DONE')} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 12px' }}>Done</button>
                  )}
                </div>
              </div>
            );
          })}
          {project.tasks.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No tasks in this project.</p>}
        </div>
      </div>
    </>
  );
};

export default ProjectDetails;
