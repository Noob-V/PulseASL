export function downloadReport({ subMode, sessionLetters, durationSec, date }) {
  const totalDone  = sessionLetters.length
  const correct    = sessionLetters.filter(r => r.correct).length
  const skipped    = totalDone - correct
  const acc        = totalDone ? Math.round((correct / totalDone) * 100) : 0
  const mins       = Math.floor(durationSec / 60)
  const secs       = durationSec % 60
  const durStr     = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
  const medalEmoji = acc >= 90 ? String.fromCodePoint(0x1F3C6) : acc >= 70 ? String.fromCodePoint(0x1F948) : acc >= 50 ? String.fromCodePoint(0x1F44F) : String.fromCodePoint(0x1F4AA)
  const strong     = sessionLetters.filter(r => r.correct && r.confidence >= 75).map(r => r.letter)
  const weak       = sessionLetters.filter(r => !r.correct || r.confidence < 60).map(r => r.letter)
  const modeName   = { sequential: 'Sequential', shuffle: 'Shuffle', weak: 'Weak Focus', timed: 'Timed (60s)' }[subMode] || subMode

  const rows = sessionLetters.map(r => `
    <tr>
      <td style="font-weight:700;font-size:1.2rem;color:#1a1a2e;text-align:center;">${r.letter}</td>
      <td style="text-align:center;">
        <span style="padding:3px 12px;border-radius:20px;font-size:0.82rem;font-weight:700;
          background:${r.correct ? '#dcfce7' : '#fee2e2'};color:${r.correct ? '#16a34a' : '#dc2626'};">
          ${r.correct ? String.fromCodePoint(0x2705) + ' Correct' : String.fromCodePoint(0x274C) + ' Skipped'}
        </span>
      </td>
      <td style="text-align:center;font-weight:600;color:${r.correct ? '#16a34a' : '#9ca3af'};">
        ${r.correct ? r.confidence + '%' : '--'}
      </td>
    </tr>`).join('')

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>PulseASL Practice Report</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; background: #f9fafb; color: #1a1a2e; padding: 40px; }
  .page { max-width: 760px; margin: 0 auto; background: #fff; border-radius: 24px;
          box-shadow: 0 4px 32px rgba(0,0,0,0.08); padding: 48px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
  .brand { font-size: 1.5rem; font-weight: 800; color: #2d6a4f; }
  .brand span { color: #e76f51; }
  .meta { text-align: right; font-size: 0.82rem; color: #6b7280; }
  .title { font-size: 2rem; font-weight: 800; margin-bottom: 6px; }
  .subtitle { color: #6b7280; font-size: 0.9rem; margin-bottom: 32px; }
  .stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; margin-bottom: 36px; }
  .stat { background: #f9fafb; border-radius: 16px; padding: 20px; text-align: center;
          border: 1.5px solid #e5e7eb; }
  .stat .val { font-size: 2.2rem; font-weight: 800; }
  .stat .lbl { font-size: 0.78rem; color: #6b7280; margin-top: 4px; }
  .section-title { font-size: 0.78rem; font-weight: 700; text-transform: uppercase;
                   letter-spacing: 1px; color: #9ca3af; margin-bottom: 14px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }
  th { background: #f3f4f6; padding: 10px 14px; font-size: 0.78rem; font-weight: 700;
       text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; }
  td { padding: 10px 14px; border-bottom: 1px solid #f3f4f6; }
  .badge-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
  .badge { padding: 5px 13px; border-radius: 20px; font-size: 0.83rem; font-weight: 700; }
  .badge.green { background: #dcfce7; color: #16a34a; }
  .badge.red   { background: #fee2e2; color: #dc2626; }
  .footer { text-align: center; color: #9ca3af; font-size: 0.78rem; margin-top: 32px;
            padding-top: 24px; border-top: 1px solid #f3f4f6; }
  .medal { font-size: 2.8rem; text-align: center; margin-bottom: 6px; }
  @media print {
    body { padding: 0; background: #fff; }
    .page { box-shadow: none; border-radius: 0; }
  }
</style>
</head>
<body>
<div class="page">
  <div class="header">
    <div>
      <div class="brand">Pulse<span>ASL</span></div>
      <div style="font-size:0.78rem;color:#9ca3af;margin-top:2px;">American Sign Language Practice</div>
    </div>
    <div class="meta">
      <div>${date}</div>
      <div>Mode: ${modeName}</div>
      <div>Duration: ${durStr}</div>
    </div>
  </div>

  <div class="medal">${medalEmoji}</div>
  <h1 class="title" style="text-align:center;">Practice Session Report</h1>
  <p class="subtitle" style="text-align:center;">${acc >= 90 ? 'Outstanding performance!' : acc >= 70 ? 'Great session, keep it up!' : acc >= 50 ? 'Good effort -- keep practicing!' : 'Every rep builds your skills!'}</p>

  <div class="stats">
    <div class="stat"><div class="val" style="color:#2d6a4f;">${acc}%</div><div class="lbl">Accuracy</div></div>
    <div class="stat"><div class="val" style="color:#16a34a;">${correct}</div><div class="lbl">Correct</div></div>
    <div class="stat"><div class="val" style="color:#f59e0b;">${skipped}</div><div class="lbl">Skipped</div></div>
  </div>

  ${strong.length > 0 ? `
  <div class="section-title">${String.fromCodePoint(0x2B50)} Strong Letters</div>
  <div class="badge-row">${strong.map(l => `<span class="badge green">${l}</span>`).join('')}</div>
  ` : ''}

  ${weak.length > 0 ? `
  <div class="section-title">${String.fromCodePoint(0x1F4C8)} Practice More</div>
  <div class="badge-row">${[...new Set(weak)].map(l => `<span class="badge red">${l}</span>`).join('')}</div>
  ` : ''}

  <div class="section-title">Letter-by-Letter Results</div>
  <table>
    <tr><th>Letter</th><th>Result</th><th>Confidence</th></tr>
    ${rows}
  </table>

  <div class="footer">Generated by PulseASL . ${date}</div>
</div>
<script>window.onload = () => { window.print() }</script>
</body>
</html>`

  const win = window.open('', '_blank', 'width=840,height=700')
  if (win) { win.document.write(html); win.document.close() }
}
