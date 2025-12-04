import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function LandingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    projectName: '',
    description: '',
    teamSize: 5,
    deadline: '',
    priorities: [] as string[]
  });

  const priorityOptions = ['Speed', 'Quality', 'Cost', 'Scalability', 'Security'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/estimate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to generate plan');

      const data = await response.json();
      navigate(`/plan/${data.planId}`);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate plan. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const togglePriority = (priority: string) => {
    setFormData(prev => ({
      ...prev,
      priorities: prev.priorities.includes(priority)
        ? prev.priorities.filter(p => p !== priority)
        : [...prev.priorities, priority]
    }));
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4">
          🎃 Skeleton Crew
        </h1>
        <p className="text-xl opacity-80">
          AI-Powered Team Task Breakdown Generator
        </p>
      </div>

      <div className="card bg-white rounded-2xl shadow-xl p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Name */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Project Name
            </label>
            <input
              type="text"
              required
              value={formData.projectName}
              onChange={e => setFormData({ ...formData, projectName: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 focus:outline-none transition-colors"
              placeholder="My Awesome Project"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Project Description
            </label>
            <textarea
              required
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 focus:outline-none transition-colors"
              rows={4}
              placeholder="Describe your project goals, features, and requirements..."
            />
          </div>

          {/* Team Size */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Team Size: {formData.teamSize} people
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={formData.teamSize}
              onChange={e => setFormData({ ...formData, teamSize: parseInt(e.target.value) })}
              className="w-full"
            />
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Deadline
            </label>
            <input
              type="date"
              required
              value={formData.deadline}
              onChange={e => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-blue-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Priorities */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              Priorities (select multiple)
            </label>
            <div className="flex flex-wrap gap-2">
              {priorityOptions.map(priority => (
                <button
                  key={priority}
                  type="button"
                  onClick={() => togglePriority(priority)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    formData.priorities.includes(priority)
                      ? 'bg-blue-500 text-white shadow-lg'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 rounded-lg font-bold text-white text-lg transition-all duration-300 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}
          >
            {loading ? '🎃 Summoning the Skeleton Crew...' : '🚀 Generate Task Breakdown'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LandingPage;
