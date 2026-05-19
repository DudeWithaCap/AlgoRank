import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLeaderboard } from '../api/client';
import useAuthStore from '../store/auth';
import styles from './Leaderboard.module.css';

const STATUS_COLORS = {
  'Senior': '#f59e0b',
  'Middle': '#0ea5e9',
  'Junior': '#00ff88',
  'Новичок': '#64748b',
};

export default function Leaderboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard()
      .then(setRows)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={() => navigate('/arena')}>← Арена</button>
        <h1 className={styles.title}>Лидерборд</h1>
        <button className={styles.profileBtn} onClick={() => navigate('/profile')}>Мой профиль</button>
      </div>

      <div className={styles.container}>
        {loading ? (
          <div className={styles.loadingRow}>
            <div className={styles.spinner} />
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>#</th>
                <th className={styles.th}>Игрок</th>
                <th className={styles.th}>Статус</th>
                <th className={styles.th}>XP</th>
                <th className={styles.th}>Задач</th>
                <th className={styles.th}>Стрик</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isMe = user && row.username === user.username;
                return (
                  <tr key={row.id} className={isMe ? styles.myRow : styles.row}>
                    <td className={styles.td}>
                      <span className={row.rank <= 3 ? styles.topRank : styles.rank}>
                        {row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : row.rank}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.username}>{row.username}</span>
                      {isMe && <span className={styles.youBadge}>Вы</span>}
                    </td>
                    <td className={styles.td}>
                      <span
                        className={styles.statusBadge}
                        style={{ color: STATUS_COLORS[row.status], borderColor: STATUS_COLORS[row.status] + '40' }}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.xp}>{row.xp.toLocaleString()}</span>
                    </td>
                    <td className={styles.td}>{row.solved_count}</td>
                    <td className={styles.td}>{row.streak > 0 ? `🔥 ${row.streak}` : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
