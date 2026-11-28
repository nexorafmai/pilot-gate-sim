// Project isolation: every project lives under projects/<name>/ with its own state, memory notes and files.
// An agent is bound to one project and every path it touches goes through resolve().
const path = require('node:path');

function resolve(root, project, rel) {
  if (!/^[a-z0-9-]+$/.test(project)) throw new Error('bad project name');
  const base = path.resolve(root, 'projects', project);
  const target = path.resolve(base, rel);
  if (target !== base && !target.startsWith(base + path.sep)) throw new Error('path escapes project: ' + rel);
  return target;
}

// An approval or task id from one project is never valid in another: they are checked against that project's own state only.
function approvalValid(state, project, taskId, sha) {
  if (state.project !== project) return false;
  const t = state.tasks.find(x => x.id === taskId);
  return !!t && t.sha === sha && (t.approvals || []).some(a => a.sha === sha);
}

module.exports = { resolve, approvalValid };
