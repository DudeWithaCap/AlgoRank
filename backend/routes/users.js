const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const db = new Database(path.join(__dirname, '../db/algorank.db'));
db.pragma('foreign_keys = ON');

const XP_TABLE = { easy: 30, medium: 60, hard: 100 };
const HINT_PENALTY = { easy: 5, medium: 10, hard: 15 };

const LEVEL_THRESHOLDS = [
  { level: 'senior', xp: 2500, tasks: 50 },
  { level: 'middle', xp: 1000, tasks: 25 },
  { level: 'junior', xp: 300, tasks: 10 },
];

function getStatus(xp, solvedCount) {
  if (xp >= 2500 && solvedCount >= 50) return 'Senior';
  if (xp >= 1000 && solvedCount >= 25) return 'Middle';
  if (xp >= 300 && solvedCount >= 10) return 'Junior';
  return 'Новичок';
}

function checkAchievements(db, userId, task, allSolved) {
  const unlocked = [];

  function unlock(key) {
    const exists = db.prepare('SELECT id FROM achievements WHERE user_id = ? AND key = ?').get(userId, key);
    if (!exists) {
      db.prepare('INSERT INTO achievements (user_id, key) VALUES (?, ?)').run(userId, key);
      unlocked.push(key);
    }
  }

  const passedTasks = allSolved.filter(t => t.passed);

  // first_win
  if (passedTasks.length === 1) unlock('first_win');

  // no_hint_streak_5 — последние 5 побед без подсказок
  if (passedTasks.length >= 5) {
    const last5 = passedTasks.slice(-5);
    if (last5.every(t => !t.used_hint)) unlock('no_hint_streak_5');
  }

  // topic_master_{X} — 5 верных по одной теме
  const topicCount = {};
  passedTasks.forEach(t => { topicCount[t.topic] = (topicCount[t.topic] || 0) + 1; });
  Object.entries(topicCount).forEach(([topic, count]) => {
    if (count >= 5) unlock(`topic_master_${topic}`);
  });

  // speed_demon — решил за < 60 сек
  if (task.passed && task.time_seconds < 60) unlock('speed_demon');

  // comeback — победил после 3 поражений подряд
  if (task.passed && allSolved.length >= 4) {
    const prev3 = allSolved.slice(-4, -1);
    if (prev3.every(t => !t.passed)) unlock('comeback');
  }

  return unlocked;
}

router.get('/profile', authMiddleware, (req, res) => {
  const user = db.prepare(
    'SELECT id, username, full_name, email, xp, streak, last_active, created_at FROM users WHERE id = ?'
  ).get(req.user.id);

  if (!user) return res.status(404).json({ error: 'User not found' });

  const solvedCount = db.prepare(
    'SELECT COUNT(*) as count FROM solved_tasks WHERE user_id = ? AND passed = 1'
  ).get(req.user.id).count;

  const achievements = db.prepare(
    'SELECT key, unlocked_at FROM achievements WHERE user_id = ?'
  ).all(req.user.id);

  const certificates = db.prepare(
    'SELECT level, issued_at FROM certificates WHERE user_id = ?'
  ).all(req.user.id);

  res.json({
    ...user,
    status: getStatus(user.xp, solvedCount),
    solvedCount,
    achievements,
    certificates,
  });
});

router.get('/leaderboard', (req, res) => {
  const rows = db.prepare(
    `SELECT u.id, u.username, u.xp, u.streak,
            COUNT(CASE WHEN s.passed = 1 THEN 1 END) as solved_count
     FROM users u
     LEFT JOIN solved_tasks s ON s.user_id = u.id
     GROUP BY u.id
     ORDER BY u.xp DESC
     LIMIT 20`
  ).all();

  res.json(rows.map((r, i) => ({ ...r, rank: i + 1, status: getStatus(r.xp, r.solved_count) })));
});

router.post('/complete-task', authMiddleware, (req, res) => {
  const { topic, difficulty, language, passed, score, time_seconds, used_hint } = req.body;

  if (!topic || !difficulty || !language) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // XP calculation
  let xpEarned = 0;
  if (passed) {
    xpEarned = XP_TABLE[difficulty] || 30;
    if (used_hint) xpEarned -= (HINT_PENALTY[difficulty] || 5);

    // streak bonus
    const today = new Date().toISOString().slice(0, 10);
    const lastActive = user.last_active ? user.last_active.slice(0, 10) : null;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    let newStreak = user.streak;
    if (lastActive === yesterday) newStreak = user.streak + 1;
    else if (lastActive !== today) newStreak = 1;

    if (newStreak >= 7) xpEarned = Math.round(xpEarned * 1.1);

    db.prepare('UPDATE users SET xp = xp + ?, streak = ?, last_active = ? WHERE id = ?')
      .run(xpEarned, newStreak, new Date().toISOString(), user.id);
  }

  // Save task
  const taskResult = db.prepare(
    `INSERT INTO solved_tasks (user_id, topic, difficulty, language, passed, xp_earned, time_seconds, used_hint)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(user.id, topic, difficulty, language, passed ? 1 : 0, xpEarned, time_seconds || null, used_hint ? 1 : 0);

  // Check for certificate unlock
  const updatedUser = db.prepare('SELECT xp FROM users WHERE id = ?').get(user.id);
  const solvedCount = db.prepare(
    'SELECT COUNT(*) as count FROM solved_tasks WHERE user_id = ? AND passed = 1'
  ).get(user.id).count;

  const certUnlocked = [];
  for (const { level, xp, tasks } of LEVEL_THRESHOLDS) {
    if (updatedUser.xp >= xp && solvedCount >= tasks) {
      const exists = db.prepare('SELECT id FROM certificates WHERE user_id = ? AND level = ?').get(user.id, level);
      if (!exists) {
        db.prepare('INSERT INTO certificates (user_id, level) VALUES (?, ?)').run(user.id, level);
        certUnlocked.push(level);
      }
    }
  }

  // Check achievements
  const allSolved = db.prepare(
    'SELECT * FROM solved_tasks WHERE user_id = ? ORDER BY solved_at ASC'
  ).all(user.id);

  const newAchievements = checkAchievements(db, user.id, { passed, time_seconds, used_hint }, allSolved);

  res.json({
    xp_earned: xpEarned,
    new_achievements: newAchievements,
    cert_unlocked: certUnlocked,
    total_xp: updatedUser.xp,
    status: getStatus(updatedUser.xp, solvedCount),
  });
});

module.exports = router;
