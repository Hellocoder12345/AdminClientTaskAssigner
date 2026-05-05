import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { FolderKanban, Plus } from 'lucide-react';

interface Project {
  id: number;
  name: string;
  description: string;
  _count: { tasks: number };
}

const Projects: React.FC = () => {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data);
    } catch (error) {
      console.error('Failed to fetch projects', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/projects', { name, description });
      setShowCreate(false);
      setName('');
      setDescription('');
      fetchProjects();
    } catch (error) {
      console.error('Failed to create project', error);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="header">
          <div>
            <h1 style={{ marginBottom: '8px' }}>Projects</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Manage your team's projects.</p>
          </div>
          {isAdmin && (
            <button onClick={() => setShowCreate(!showCreate)} className="btn btn-primary">
              <Plus size={18} /> New Project
            </button>
          )}
        </div>

        {showCreate && (
          <div className="glass-card" style={{ marginBottom: '32px' }}>
            <h3 style={{ marginBottom: '16px' }}>Create New Project</h3>
            <form onSubmit={handleCreate}>
              <div className="input-group">
                <label>Project Name</label>
                <input type="text" className="input-field" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea className="input-field" value={description} onChange={e => setDescription(e.target.value)} rows={3}></textarea>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <button type="submit" className="btn btn-primary">Create</button>
                <button type="button" onClick={() => setShowCreate(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="grid">
          {projects.map(project => (
            <Link to={`/projects/${project.id}`} key={project.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="glass-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ padding: '12px', background: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px', color: '#a78bfa' }}>
                    <FolderKanban size={24} />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{project.name}</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.95rem' }}>
                  {project.description || 'No description provided.'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid var(--surface-border)' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Tasks</span>
                  <span className="badge badge-todo">{project._count.tasks}</span>
                </div>
              </div>
            </Link>
          ))}
          {projects.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No projects found.</p>}
        </div>
      </div>
    </>
  );
};

export default Projects;
