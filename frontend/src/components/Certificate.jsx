import { jsPDF } from 'jspdf';
import styles from './Certificate.module.css';

const LEVEL_META = {
  junior: { label: 'Junior Developer',  accent: [22, 163, 74],   badge: '🟢' },
  middle: { label: 'Middle Developer',  accent: [14, 165, 233],  badge: '🔵' },
  senior: { label: 'Senior Developer',  accent: [217, 119, 6],   badge: '🟡' },
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
}

function downloadPDF(username, level, issuedAt) {
  const meta = LEVEL_META[level] || LEVEL_META.junior;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  const W = 297, H = 210;
  const [r, g, b] = meta.accent;

  // White background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');

  // Top color bar
  doc.setFillColor(r, g, b);
  doc.rect(0, 0, W, 8, 'F');

  // Bottom color bar
  doc.rect(0, H - 8, W, 8, 'F');

  // Left sidebar accent
  doc.setFillColor(r, g, b, 0.08);
  doc.setFillColor(Math.min(255, r + 180), Math.min(255, g + 180), Math.min(255, b + 180));
  doc.rect(0, 8, 12, H - 16, 'F');

  // Outer border
  doc.setDrawColor(r, g, b);
  doc.setLineWidth(0.8);
  doc.rect(14, 12, W - 28, H - 24);

  // Inner border (thin)
  doc.setLineWidth(0.3);
  doc.setDrawColor(r, g, b);
  doc.rect(17, 15, W - 34, H - 30);

  // AlgoRank wordmark
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(r, g, b);
  doc.text('AlgoRank', W / 2, 30, { align: 'center' });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('CERTIFICATE OF ACHIEVEMENT', W / 2, 38, { align: 'center' });

  // Decorative line
  doc.setDrawColor(r, g, b);
  doc.setLineWidth(0.5);
  doc.line(W / 2 - 50, 43, W / 2 + 50, 43);

  // Level title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(40);
  doc.setTextColor(r, g, b);
  doc.text(meta.label.toUpperCase(), W / 2, 88, { align: 'center' });

  // Presented to
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('This certificate is proudly presented to', W / 2, 106, { align: 'center' });

  // Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(30, 30, 30);
  doc.text(username, W / 2, 122, { align: 'center' });

  // Name underline
  doc.setDrawColor(r, g, b);
  doc.setLineWidth(0.4);
  const nameWidth = doc.getTextWidth(username);
  doc.line(W / 2 - nameWidth / 2, 125, W / 2 + nameWidth / 2, 125);

  // Description
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(80, 80, 80);
  doc.text(
    `for successfully completing the ${meta.label} level algorithmic challenges on AlgoRank`,
    W / 2, 138, { align: 'center' }
  );

  // Date
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text(`Issued: ${formatDate(issuedAt)}`, W / 2, 150, { align: 'center' });

  // Bottom decorative line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(W / 2 - 60, 158, W / 2 + 60, 158);

  // Footer
  doc.setFontSize(7.5);
  doc.setTextColor(160, 160, 160);
  doc.text('algorank.io', W / 2, 165, { align: 'center' });

  doc.save(`algorank-${level}-${username}.pdf`);
}

export default function Certificate({ username, level, issuedAt }) {
  const meta = LEVEL_META[level] || LEVEL_META.junior;
  const [r, g, b] = meta.accent;
  const color = `rgb(${r},${g},${b})`;

  return (
    <div className={styles.card} style={{ borderColor: color + '50' }}>
      <div className={styles.badge}>{meta.badge}</div>
      <div className={styles.info}>
        <div className={styles.level} style={{ color }}>{meta.label}</div>
        <div className={styles.name}>{username}</div>
        <div className={styles.date}>Выдан {formatDate(issuedAt)}</div>
      </div>
      <button
        className={styles.downloadBtn}
        style={{ borderColor: color + '60', color }}
        onClick={() => downloadPDF(username, level, issuedAt)}
      >
        ↓ PDF
      </button>
    </div>
  );
}
