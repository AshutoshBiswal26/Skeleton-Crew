import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Subtask {
  id: string;
  title: string;
  estimatedHours: number;
  role: string;
}

interface Task {
  id: string;
  epicId: string;
  title: string;
  description: string;
  estimatedHours: number;
  role: string;
  priority: string;
  dependencies: string[];
  subtasks: Subtask[];
}

interface Epic {
  id: string;
  title: string;
  description: string;
  tasks: string[];
}

interface Role {
  name: string;
  description: string;
  count: number;
}

interface Risk {
  title: string;
  severity: string;
  mitigation: string;
}

interface Plan {
  id: string;
  projectName: string;
  description: string;
  teamSize: number;
  deadline: string;
  priorities: string[];
  epics: Epic[];
  tasks: Task[];
  roles: Role[];
  risks: Risk[];
}

function PlanPage() {
  const { id } = useParams();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedEpics, setExpandedEpics] = useState<Set<string>>(new Set());
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchPlan();
  }, [id]);

  const fetchPlan = async () => {
    try {
      const response = await fetch(`${API_URL}/api/plan/${id}`);
      if (!response.ok) throw new Error('Plan not found');
      const data = await response.json();
      setPlan(data);
      // Expand all epics by default
      setExpandedEpics(new Set(data.epics.map((e: Epic) => e.id)));
    } catch (error) {
      console.error('Error fetching plan:', error);
      alert('Failed to load plan');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'markdown' | 'csv') => {
    try {
      const response = await fetch(`${API_URL}/api/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: id, format })
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${plan?.projectName}-plan.${format === 'markdown' ? 'md' : 'csv'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export');
    }
  };

  const toggleEpic = (epicId: string) => {
    setExpandedEpics(prev => {
      const next = new Set(prev);
      if (next.has(epicId)) {
        next.delete(epicId);
      } else {
        next.add(epicId);
      }
      return next;
    });
  };

  const toggleTask = (taskId: string) => {
    setExpandedTasks(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl">🎃 Loading plan...</div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl">Plan not found</div>
      </div>
    );
  }

  const totalHours = plan.tasks.reduce((sum, task) => sum + task.estimatedHours, 0);

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      {/* Header */}
      <div className="card bg-white rounded-2xl shadow-xl p-8 mb-8">
        <h1 className="text-4xl font-bold mb-4">{plan.projectName}</h1>
        <p className="text-lg mb-4 opacity-80">{plan.description}</p>
        <div className="flex flex-wrap gap-4 text-sm">
          <div><strong>Team:</strong> {plan.teamSize} people</div>
          <div><strong>Deadline:</strong> {plan.deadline}</div>
          <div><strong>Total Hours:</strong> {totalHours}h</div>
          <div><strong>Priorities:</strong> {plan.priorities.join(', ')}</div>
        </div>
      </div>

      {/* Export Buttons */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={() => handleExport('markdown')}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors"
        >
          📄 Export Markdown
        </button>
        <button
          onClick={() => handleExport('csv')}
          className="px-6 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
        >
          📊 Export CSV
        </button>
      </div>

      {/* Role Legend */}
      <div className="card bg-white rounded-2xl shadow-xl p-8 mb-8">
        <h2 className="text-2xl font-bold mb-4">👻 Role Legend</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan.roles.map(role => (
            <div key={role.name} className="p-4 bg-gray-50 rounded-lg">
              <div className="font-bold">{role.name} ({role.count}x)</div>
              <div className="text-sm opacity-80">{role.description}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Epics & Tasks */}
      <div className="space-y-6">
        {plan.epics.map(epic => {
          const epicTasks = plan.tasks.filter(t => t.epicId === epic.id);
          const epicHours = epicTasks.reduce((sum, t) => sum + t.estimatedHours, 0);
          const isExpanded = expandedEpics.has(epic.id);

          return (
            <div key={epic.id} className="card bg-white rounded-2xl shadow-xl overflow-hidden">
              {/* Epic Header */}
              <div
                className="epic-header p-6 cursor-pointer bg-gradient-to-r from-blue-500 to-blue-600 text-white"
                onClick={() => toggleEpic(epic.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold mb-2">{epic.title}</h3>
                    <p className="opacity-90">{epic.description}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-sm opacity-90">{epicTasks.length} tasks</div>
                    <div className="text-lg font-bold">{epicHours}h</div>
                    <div className="text-2xl">{isExpanded ? '▼' : '▶'}</div>
                  </div>
                </div>
              </div>

              {/* Tasks */}
              {isExpanded && (
                <div className="p-6 space-y-4">
                  {epicTasks.map(task => {
                    const isTaskExpanded = expandedTasks.has(task.id);
                    const priorityColors = {
                      high: 'bg-red-100 text-red-800',
                      medium: 'bg-yellow-100 text-yellow-800',
                      low: 'bg-green-100 text-green-800'
                    };

                    return (
                      <div key={task.id} className="task-item border-l-4 border-blue-500 bg-gray-50 rounded-lg">
                        <div
                          className="p-4 cursor-pointer"
                          onClick={() => toggleTask(task.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="text-lg font-bold">{task.title}</h4>
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
                                  {task.priority}
                                </span>
                              </div>
                              <p className="text-sm opacity-80 mb-2">{task.description}</p>
                              <div className="flex flex-wrap gap-3 text-sm">
                                <span>⏱️ {task.estimatedHours}h</span>
                                <span>👤 {task.role}</span>
                                {task.dependencies.length > 0 && (
                                  <span>🔗 Depends on: {task.dependencies.join(', ')}</span>
                                )}
                              </div>
                            </div>
                            <div className="text-2xl ml-4">
                              {isTaskExpanded ? '▼' : '▶'}
                            </div>
                          </div>
                        </div>

                        {/* Subtasks */}
                        {isTaskExpanded && task.subtasks.length > 0 && (
                          <div className="px-4 pb-4 pl-8 space-y-2">
                            {task.subtasks.map(subtask => (
                              <div key={subtask.id} className="p-3 bg-white rounded border-l-2 border-gray-300">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium">{subtask.title}</span>
                                  <div className="text-sm text-gray-600">
                                    <span className="mr-3">⏱️ {subtask.estimatedHours}h</span>
                                    <span>👤 {subtask.role}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Risks */}
      {plan.risks.length > 0 && (
        <div className="card bg-white rounded-2xl shadow-xl p-8 mt-8">
          <h2 className="text-2xl font-bold mb-4">⚠️ Risk Assessment</h2>
          <div className="space-y-4">
            {plan.risks.map((risk, idx) => {
              const severityColors = {
                high: 'border-red-500 bg-red-50',
                medium: 'border-yellow-500 bg-yellow-50',
                low: 'border-green-500 bg-green-50'
              };

              return (
                <div
                  key={idx}
                  className={`p-4 border-l-4 rounded ${severityColors[risk.severity as keyof typeof severityColors]}`}
                >
                  <div className="font-bold mb-1">{risk.title}</div>
                  <div className="text-sm">
                    <span className="font-semibold">Severity:</span> {risk.severity} |{' '}
                    <span className="font-semibold">Mitigation:</span> {risk.mitigation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default PlanPage;
