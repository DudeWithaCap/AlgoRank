import { useNavigate, useLocation } from 'react-router-dom';
import styles from './Result.module.css';

export default function Result() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    navigate('/arena');
    return null;
  }

  const { evaluation, task, code, language, topic, difficulty, elapsed, hintUsed } = state;
  const { correct, score, time_complexity, space_complexity, feedback, optimal_solution, optimal_explanation } = evaluation;

  function formatTime(s) {
    if (!s) return '—';
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}м ${sec}с` : `${sec}с`;
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={`${styles.verdict} ${correct ? styles.win : styles.lose}`}>
          <div className={styles.verdictIcon}>{correct ? '✓' : '✗'}</div>
          <div className={styles.verdictText}>{correct ? 'Победа!' : 'Неверное решение'}</div>
          <div className={styles.score}>{score}/100</div>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Сложность</div>
            <div className={styles.statValue}>{difficulty}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Время</div>
            <div className={styles.statValue}>{formatTime(elapsed)}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>По времени</div>
            <div className={styles.statValue}>{time_complexity}</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>По памяти</div>
            <div className={styles.statValue}>{space_complexity}</div>
          </div>
          {hintUsed && (
            <div className={styles.stat}>
              <div className={styles.statLabel}>Подсказка</div>
              <div className={`${styles.statValue} ${styles.hintPenalty}`}>использована</div>
            </div>
          )}
        </div>

        <div className={styles.card}>
          <div className={styles.cardLabel}>Фидбек от ИИ</div>
          <p className={styles.feedback}>{feedback}</p>
        </div>

        {optimal_solution && (
          <div className={styles.card}>
            <div className={styles.cardLabel}>Оптимальное решение</div>
            <pre className={styles.codeBlock}><code>{optimal_solution}</code></pre>
            {optimal_explanation && (
              <p className={styles.explanation}>{optimal_explanation}</p>
            )}
          </div>
        )}

        <div className={styles.card}>
          <div className={styles.cardLabel}>Твоё решение</div>
          <pre className={styles.codeBlock}><code>{code}</code></pre>
        </div>

        <div className={styles.actions}>
          <button className={styles.btnSecondary} onClick={() => navigate('/profile')}>
            Мой профиль
          </button>
          <button
            className={styles.btnPrimary}
            onClick={() => navigate('/arena')}
          >
            Новая дуэль
          </button>
        </div>
      </div>
    </div>
  );
}
