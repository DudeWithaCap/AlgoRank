import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generateTask, evaluateCode, getHint, completeTask } from '../api/client';
import CodeEditor from '../components/CodeEditor';
import styles from './Duel.module.css';

const AI_ERRORS = {
  DAILY_LIMIT: 'Дневной лимит AI исчерпан. Попробуй завтра или обратись к организатору.',
  RATE_LIMIT:  'AI временно перегружен. Подожди немного и попробуй снова.',
  AI_ERROR:    'AI недоступен. Проверь подключение к интернету.',
};

function friendlyError(err) {
  return AI_ERRORS[err?.code] || AI_ERRORS[err?.message] || 'Что-то пошло не так. Попробуй ещё раз.';
}

export default function Duel() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { topic, difficulty, language } = state || {};

  const [task, setTask] = useState(null);
  const [code, setCode] = useState('');
  const [hint, setHint] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [error, setError] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const startTime = useRef(Date.now());
  const timerRef = useRef(null);

  useEffect(() => {
    if (!topic || !difficulty || !language) {
      navigate('/arena');
      return;
    }
    loadTask();
  }, []);

  useEffect(() => {
    if (!loading) {
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime.current) / 1000));
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [loading]);

  async function loadTask() {
    setLoading(true);
    setError('');
    try {
      const data = await generateTask(topic, difficulty, language);
      setTask(data);
      startTime.current = Date.now();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!code.trim()) return;
    setSubmitting(true);
    clearInterval(timerRef.current);
    try {
      const evaluation = await evaluateCode(task, code, language);
      await completeTask({
        topic,
        difficulty,
        language,
        passed: evaluation.correct,
        score: evaluation.score,
        time_seconds: elapsed,
        used_hint: hintUsed,
      });
      navigate('/result', { state: { evaluation, task, code, language, topic, difficulty, elapsed, hintUsed } });
    } catch (err) {
      setError(friendlyError(err));
      setSubmitting(false);
    }
  }

  async function handleHint() {
    if (hintUsed || hintLoading) return;
    setHintLoading(true);
    try {
      const data = await getHint(task, code);
      setHint(data.hint);
      setHintUsed(true);
    } catch {
      setHint('Не удалось получить подсказку.');
    } finally {
      setHintLoading(false);
    }
  }

  const HINT_PENALTIES = { easy: 5, medium: 10, hard: 15 };
  const penalty = HINT_PENALTIES[difficulty] || 5;

  function formatTime(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>ИИ генерирует задачу...</p>
      </div>
    );
  }

  if (error && !task) {
    return (
      <div className={styles.loading}>
        <p className={styles.errorMsg}>{error}</p>
        <button className={styles.retryBtn} onClick={loadTask}>Попробовать снова</button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.topLeft}>
          <span className={styles.badgeTopic}>{topic}</span>
          <span className={`${styles.badgeDiff} ${styles[difficulty]}`}>{difficulty}</span>
          <span className={styles.badgeLang}>{language}</span>
        </div>
        <div className={styles.timer}>{formatTime(elapsed)}</div>
        <button className={styles.abandon} onClick={() => navigate('/arena')}>Сдаться</button>
      </div>

      <div className={styles.layout}>
        <aside className={styles.taskPanel}>
          <h2 className={styles.taskTitle}>{task.title}</h2>
          <p className={styles.taskDesc}>{task.description}</p>

          <div className={styles.taskBlock}>
            <div className={styles.taskBlockLabel}>Входные данные</div>
            <div className={styles.taskBlockText}>{task.input}</div>
          </div>
          <div className={styles.taskBlock}>
            <div className={styles.taskBlockLabel}>Выходные данные</div>
            <div className={styles.taskBlockText}>{task.output}</div>
          </div>
          <div className={styles.taskBlock}>
            <div className={styles.taskBlockLabel}>Пример</div>
            <div className={styles.example}>
              <div><span className={styles.exLabel}>Вход:</span> <code>{task.example?.input}</code></div>
              <div><span className={styles.exLabel}>Выход:</span> <code>{task.example?.output}</code></div>
            </div>
          </div>
          {task.constraints && (
            <div className={styles.taskBlock}>
              <div className={styles.taskBlockLabel}>Ограничения</div>
              <div className={styles.taskBlockText}>{task.constraints}</div>
            </div>
          )}

          {hint && (
            <div className={styles.hintBox}>
              <div className={styles.hintLabel}>Подсказка</div>
              <p>{hint}</p>
            </div>
          )}
        </aside>

        <div className={styles.editorPanel}>
          <div className={styles.editorHeader}>
            <span className={styles.editorLang}>{language}</span>
          </div>
          <CodeEditor value={code} onChange={setCode} language={language} />

          {error && <div className={styles.errorMsg}>{error}</div>}

          <div className={styles.actions}>
            <button
              className={styles.hintBtn}
              onClick={handleHint}
              disabled={hintUsed || hintLoading}
            >
              {hintUsed ? 'Подсказка использована' : hintLoading ? 'Загрузка...' : `Подсказка (−${penalty} XP)`}
            </button>
            <button
              className={styles.submitBtn}
              onClick={handleSubmit}
              disabled={submitting || !code.trim()}
            >
              {submitting ? 'Оценивается...' : 'Отправить решение'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
