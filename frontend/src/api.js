const BASE = 'http://localhost:8000'
export const STUDENT_ID = 1

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `Request failed: ${res.status}`)
  }
  return res.json()
}

export const api = {
  // Students
  getStudent:    (id)          => req(`/students/${id}`),
  updateStudent: (id, data)    => req(`/students/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  // Resume
  uploadResume: (id, file) => {
    const form = new FormData()
    form.append('file', file)
    return fetch(`${BASE}/resume/${id}/upload`, { method: 'POST', body: form }).then(r => r.json())
  },

  // Skills
  getSkills:  (id)       => req(`/students/${id}/skills`),
  addSkill:   (id, data) => req(`/students/${id}/skills`, { method: 'POST', body: JSON.stringify(data) }),
  deleteSkill:(id, sid)  => req(`/students/${id}/skills/${sid}`, { method: 'DELETE' }),

  // Score
  getScore: (id) => req(`/students/${id}/score`),

  // Skill Gap
  getSkillGap: (id) => req(`/students/${id}/skill-gap`),

  // Roadmap
  getRoadmap:   (id)       => req(`/students/${id}/roadmap`),
  toggleTask:   (id, key)  => req(`/students/${id}/roadmap/toggle/${key}`, { method: 'POST' }),

  // Targets
  getTargets:   (id)        => req(`/students/${id}/targets`),
  addTarget:    (id, data)  => req(`/students/${id}/targets`, { method: 'POST', body: JSON.stringify(data) }),
  setPrimary:   (id, tid)   => req(`/students/${id}/targets/${tid}/set-primary`, { method: 'PATCH' }),
  deleteTarget: (id, tid)   => req(`/students/${id}/targets/${tid}`, { method: 'DELETE' }),

  // Progress
  getMilestones:   (id)      => req(`/students/${id}/progress/milestones`),
  toggleMilestone: (id, mid) => req(`/students/${id}/progress/milestones/${mid}/toggle`, { method: 'PATCH' }),
  getWeeklyScores: (id)      => req(`/students/${id}/progress/weekly-scores`),

  // Adaption AI
  getAdaptionStatus:   ()   => req('/adaption/status'),
  syncAdaption:        ()   => req('/adaption/sync', { method: 'POST' }),
  getRecommendations:  (id) => req(`/adaption/recommend/${id}`),
}
