import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  dueDate: string;
  project: { name: string };
  assignedTo?: { id: number; name: string };
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (error) {
      console.error('Failed to update task', error);
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading dashboard...</div>;

  const todoTasks = tasks.filter(t => t.status === 'TODO');
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
  const doneTasks = tasks.filter(t => t.status === 'DONE');
  const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE');

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 style={{ marginBottom: '8px' }}>Welcome back, {user?.name}!</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Here is your task overview.</p>

        <div className="grid" style={{ marginBottom: '32px' }}>
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '16px', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', color: '#60a5fa' }}>
              <Clock size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: '24px', margin: 0 }}>{inProgressTasks.length}</h3>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>In Progress</p>
            </div>
          </div>
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', color: '#34d399' }}>
              <CheckCircle size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: '24px', margin: 0 }}>{doneTasks.length}</h3>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Completed</p>
            </div>
          </div>
          <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.2)', borderRadius: '12px', color: '#f87171' }}>
              <AlertCircle size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: '24px', margin: 0 }}>{overdueTasks.length}</h3>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Overdue</p>
            </div>
          </div>
        </div>

        <h2 style={{ marginBottom: '24px' }}>My Tasks</h2>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))' }}>
          {tasks.map(task => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';
            return (
              <div key={task.id} className="glass-card" style={{ border: isOverdue ? '1px solid rgba(239, 68, 68, 0.5)' : undefined }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0 }}>{task.title}</h3>
                  <span className={`badge ${task.status === 'TODO' ? 'badge-todo' : task.status === 'IN_PROGRESS' ? 'badge-progress' : 'badge-done'}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>Project: {task.project.name}</p>
                {task.dueDate && (
                  <p style={{ color: isOverdue ? 'var(--danger-color)' : 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} /> Due: {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                )}
                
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
          {tasks.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No tasks assigned yet.</p>}
        </div>
      </div>
    </>
  );
};

export default Dashboard;
