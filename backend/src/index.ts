import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { nanoid } from 'nanoid';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory storage for plans
const plans = new Map<string, any>();

// LLM System Prompt with JSON schema
const SYSTEM_PROMPT = `You are a project planning AI. Generate detailed project breakdowns in JSON format.

Output JSON Schema:
{
  "epics": [
    {
      "id": "epic-1",
      "title": "Epic Title",
      "description": "Epic description",
      "tasks": ["task-1", "task-2"]
    }
  ],
  "tasks": [
    {
      "id": "task-1",
      "epicId": "epic-1",
      "title": "Task Title",
      "description": "Task description",
      "estimatedHours": 8,
      "role": "Vampire Developer",
      "priority": "high",
      "dependencies": [],
      "subtasks": [
        {
          "id": "subtask-1",
          "title": "Subtask Title",
          "estimatedHours": 2,
          "role": "Zombie Tester"
        }
      ]
    }
  ],
  "roles": [
    {
      "name": "Vampire Developer",
      "description": "Senior developer who codes at night",
      "count": 2
    }
  ],
  "risks": [
    {
      "title": "Risk Title",
      "severity": "high",
      "mitigation": "Mitigation strategy"
    }
  ]
}

Use Halloween-themed role names: Vampire Developer, Zombie Tester, Werewolf Designer, Ghost DevOps, Witch PM, Skeleton Architect, etc.`;

// Call LLM API
async function callLLM(userPrompt: string): Promise<any> {
  const apiUrl = process.env.LLM_API_URL;
  const apiKey = process.env.LLM_API_KEY;
  
  if (!apiUrl || !apiKey) {
    throw new Error('LLM_API_URL and LLM_API_KEY must be set');
  }

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4', // Change based on your provider
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' } // For OpenAI JSON mode
    })
  });

  if (!response.ok) {
    throw new Error(`LLM API error: ${response.statusText}`);
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}

// Fallback data for development
function getFallbackPlan(projectName: string, teamSize: number): any {
  return {
    epics: [
      {
        id: 'epic-1',
        title: 'Core Infrastructure',
        description: 'Set up foundational architecture',
        tasks: ['task-1', 'task-2']
      }
    ],
    tasks: [
      {
        id: 'task-1',
        epicId: 'epic-1',
        title: 'Database Setup',
        description: 'Configure database and schemas',
        estimatedHours: 8,
        role: 'Skeleton Architect',
        priority: 'high',
        dependencies: [],
        subtasks: [
          { id: 'subtask-1', title: 'Design schema', estimatedHours: 3, role: 'Skeleton Architect' },
          { id: 'subtask-2', title: 'Setup migrations', estimatedHours: 5, role: 'Vampire Developer' }
        ]
      },
      {
        id: 'task-2',
        epicId: 'epic-1',
        title: 'API Development',
        description: 'Build REST API endpoints',
        estimatedHours: 16,
        role: 'Vampire Developer',
        priority: 'high',
        dependencies: ['task-1'],
        subtasks: [
          { id: 'subtask-3', title: 'Create routes', estimatedHours: 8, role: 'Vampire Developer' },
          { id: 'subtask-4', title: 'Add validation', estimatedHours: 4, role: 'Zombie Tester' },
          { id: 'subtask-5', title: 'Write tests', estimatedHours: 4, role: 'Zombie Tester' }
        ]
      }
    ],
    roles: [
      { name: 'Skeleton Architect', description: 'Designs system architecture', count: 1 },
      { name: 'Vampire Developer', description: 'Codes through the night', count: Math.ceil(teamSize * 0.5) },
      { name: 'Zombie Tester', description: 'Never stops testing', count: Math.ceil(teamSize * 0.3) },
      { name: 'Werewolf Designer', description: 'Transforms ideas into UI', count: 1 }
    ],
    risks: [
      { title: 'Tight deadline', severity: 'high', mitigation: 'Prioritize MVP features' },
      { title: 'Team coordination', severity: 'medium', mitigation: 'Daily standups' }
    ]
  };
}

// POST /api/estimate - Generate project plan
app.post('/api/estimate', async (req, res) => {
  try {
    const { projectName, description, teamSize, deadline, priorities } = req.body;

    const userPrompt = `Generate a detailed project breakdown for:
Project: ${projectName}
Description: ${description}
Team Size: ${teamSize} people
Deadline: ${deadline}
Priorities: ${priorities.join(', ')}

Create realistic epics, tasks with subtasks, estimated hours, Halloween-themed role assignments, dependencies, and risk assessment. Ensure total hours fit the team size and deadline.`;

    let planData;
    
    // Use fallback in dev mode or call real LLM
    if (process.env.DEV_FALLBACK === 'true') {
      console.log('Using fallback data (DEV_FALLBACK=true)');
      planData = getFallbackPlan(projectName, teamSize);
    } else {
      planData = await callLLM(userPrompt);
    }

    const planId = nanoid();
    plans.set(planId, {
      id: planId,
      projectName,
      description,
      teamSize,
      deadline,
      priorities,
      createdAt: new Date().toISOString(),
      ...planData
    });

    res.json({ planId, ...planData });
  } catch (error: any) {
    console.error('Error generating plan:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/plan/:id - Retrieve plan
app.get('/api/plan/:id', (req, res) => {
  const plan = plans.get(req.params.id);
  if (!plan) {
    return res.status(404).json({ error: 'Plan not found' });
  }
  res.json(plan);
});

// POST /api/export - Export plan to Markdown or CSV
app.post('/api/export', (req, res) => {
  const { planId, format } = req.body;
  const plan = plans.get(planId);
  
  if (!plan) {
    return res.status(404).json({ error: 'Plan not found' });
  }

  if (format === 'markdown') {
    const md = generateMarkdown(plan);
    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${plan.projectName}-plan.md"`);
    res.send(md);
  } else if (format === 'csv') {
    const csv = generateCSV(plan);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${plan.projectName}-plan.csv"`);
    res.send(csv);
  } else {
    res.status(400).json({ error: 'Invalid format' });
  }
});

function generateMarkdown(plan: any): string {
  let md = `# ${plan.projectName}\n\n`;
  md += `**Description:** ${plan.description}\n`;
  md += `**Team Size:** ${plan.teamSize}\n`;
  md += `**Deadline:** ${plan.deadline}\n\n`;
  
  md += `## Epics & Tasks\n\n`;
  plan.epics.forEach((epic: any) => {
    md += `### ${epic.title}\n${epic.description}\n\n`;
    const epicTasks = plan.tasks.filter((t: any) => t.epicId === epic.id);
    epicTasks.forEach((task: any) => {
      md += `- **${task.title}** (${task.estimatedHours}h, ${task.role}, Priority: ${task.priority})\n`;
      md += `  ${task.description}\n`;
      if (task.subtasks?.length) {
        task.subtasks.forEach((st: any) => {
          md += `  - ${st.title} (${st.estimatedHours}h, ${st.role})\n`;
        });
      }
      md += `\n`;
    });
  });
  
  md += `## Roles\n\n`;
  plan.roles.forEach((role: any) => {
    md += `- **${role.name}** (${role.count}x): ${role.description}\n`;
  });
  
  md += `\n## Risks\n\n`;
  plan.risks.forEach((risk: any) => {
    md += `- **${risk.title}** (${risk.severity}): ${risk.mitigation}\n`;
  });
  
  return md;
}

function generateCSV(plan: any): string {
  let csv = 'Epic,Task,Subtask,Hours,Role,Priority,Dependencies\n';
  plan.epics.forEach((epic: any) => {
    const epicTasks = plan.tasks.filter((t: any) => t.epicId === epic.id);
    epicTasks.forEach((task: any) => {
      const deps = task.dependencies?.join(';') || '';
      csv += `"${epic.title}","${task.title}","","${task.estimatedHours}","${task.role}","${task.priority}","${deps}"\n`;
      task.subtasks?.forEach((st: any) => {
        csv += `"${epic.title}","${task.title}","${st.title}","${st.estimatedHours}","${st.role}","",""\n`;
      });
    });
  });
  return csv;
}

app.listen(PORT, () => {
  console.log(`🎃 Skeleton Crew backend running on port ${PORT}`);
  console.log(`DEV_FALLBACK: ${process.env.DEV_FALLBACK || 'false'}`);
});
