document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btnGenerateToken');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const consentGiven = document.getElementById('consentCheck').checked;
    if (!consentGiven) return alert('Please give consent first!');
    const aadhaarId = document.body.getAttribute('data-uid');
    const name = document.getElementById('consentName')?.textContent || undefined;
    const dob = document.getElementById('consentDob')?.textContent || undefined;
    const res = await fetch('/api/generate-token', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aadhaarId, name, dob })
    });
    const data = await res.json();
    if (res.ok) {
      document.getElementById('tokenContainer').innerHTML = `
        <h4>🎉 Your Wristband QR 🎉</h4>
        <p>Token: ${data.token}</p>
        <img src="${data.qrImage}" alt="QR Code">
        <div class="d-grid gap-2 mt-3">
          <button type="button" class="btn btn-custom" onclick="window.print()">🖨️ Print Wristband</button>
          <a href="/dashboard" class="btn btn-outline-primary">Go to Dashboard</a>
        </div>`;
    } else {
      document.getElementById('tokenContainer').innerHTML = `❌ Error: ${data.error}`;
    }
  });
});

