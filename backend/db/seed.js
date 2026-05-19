const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, 'algorank.db'));
db.pragma('foreign_keys = ON');

function seedUser({ username, full_name, email, password, xp, streak, tasks, achievements, certs }) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    console.log(`User "${username}" already exists — skipping`);
    return existing.id;
  }

  const password_hash = bcrypt.hashSync(password, 10);
  const { lastInsertRowid: userId } = db.prepare(
    'INSERT INTO users (username, full_name, email, password_hash, xp, streak, last_active) VALUES (?,?,?,?,?,?,?)'
  ).run(username, full_name, email, password_hash, xp, streak, new Date().toISOString());

  // Solved tasks
  const insertTask = db.prepare(
    'INSERT INTO solved_tasks (user_id, topic, difficulty, language, passed, xp_earned, time_seconds, used_hint) VALUES (?,?,?,?,?,?,?,?)'
  );
  tasks.forEach(t => insertTask.run(userId, t.topic, t.difficulty, t.language, 1, t.xp, t.time, 0));

  // Achievements
  const insertAch = db.prepare('INSERT OR IGNORE INTO achievements (user_id, key) VALUES (?,?)');
  achievements.forEach(key => insertAch.run(userId, key));

  // Certificates
  const insertCert = db.prepare('INSERT OR IGNORE INTO certificates (user_id, level) VALUES (?,?)');
  certs.forEach(level => insertCert.run(userId, level));

  console.log(`✓ Seeded "${username}" (${full_name}) — ${xp} XP, certs: [${certs.join(', ')}]`);
  return userId;
}

// Senior user — all certificates
seedUser({
  username:   'adilet_k',
  full_name:  'Adilet Kabiyev',
  email:      'adilet@gmail.com',
  password:   'demo1234',
  xp:         2750,
  streak:     12,
  tasks: [
    ...Array(20).fill(null).map((_, i) => ({ topic: 'arrays',               difficulty: 'hard',   language: 'Python',     xp: 100, time: 45 + i })),
    ...Array(15).fill(null).map((_, i) => ({ topic: 'dynamic-programming',  difficulty: 'hard',   language: 'Python',     xp: 100, time: 90 + i })),
    ...Array(15).fill(null).map((_, i) => ({ topic: 'graphs',               difficulty: 'medium', language: 'JavaScript', xp: 60,  time: 120 + i })),
  ],
  achievements: ['first_win', 'speed_demon', 'no_hint_streak_5', 'comeback', 'topic_master_arrays', 'topic_master_graphs'],
  certs: ['junior', 'middle', 'senior'],
});

// Junior user — only Junior certificate
seedUser({
  username:   'yerassyl_j',
  full_name:  'Yerassyl Jetibay',
  email:      'yerassyl@gmail.com',
  password:   'demo1234',
  xp:         420,
  streak:     3,
  tasks: [
    ...Array(10).fill(null).map((_, i) => ({ topic: 'strings', difficulty: 'easy', language: 'JavaScript', xp: 30, time: 55 + i })),
    ...Array(3).fill(null).map((_, i)  => ({ topic: 'arrays',  difficulty: 'easy', language: 'JavaScript', xp: 30, time: 80 + i })),
  ],
  achievements: ['first_win', 'speed_demon'],
  certs: ['junior'],
});

console.log('\nLogin credentials:');
console.log('  Senior: adilet@gmail.com / demo1234');
console.log('  Junior: yerassyl@gmail.com / demo1234');

db.close();
