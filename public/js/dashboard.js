document.addEventListener('DOMContentLoaded', () => {
  const scanBtn = document.getElementById('btnScan');
  let currentTab = 'unscanned';

  async function scanToken() {
    const token = document.getElementById('scanTokenInput').value.trim();
    if (!token) return alert('Enter a token');
    try {
      // Fetch token detail first
      const detailRes = await fetch(`/api/token/${encodeURIComponent(token)}`);
      const detail = await detailRes.json();
      if (!detailRes.ok) {
        document.getElementById('scanDetail').innerHTML = `<span style="color:red">${detail.error}</span>`;
        return;
      }
      document.getElementById('scanDetail').innerHTML = `
        <div class="alert alert-info d-flex justify-content-between align-items-center">
          <div>
            <strong>Token:</strong> ${detail.token} &nbsp; 
            <strong>Name:</strong> ${detail.name} &nbsp; 
            <strong>Issued:</strong> ${new Date(detail.timestamp).toLocaleString()} &nbsp; 
            <strong>Status:</strong> ${detail.scanned ? '✅ Scanned' : '❌ Not scanned'}
          </div>
          ${detail.scanned ? '' : '<button id="btnVerify" class="btn btn-success btn-sm">Verify</button>'}
        </div>`;

      const btnVerify = document.getElementById('btnVerify');
      if (btnVerify) {
        btnVerify.addEventListener('click', async () => {
          const res = await fetch('/api/scan', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token })
          });
          const data = await res.json();
          document.getElementById('scanMsg').innerHTML = data.message
            ? `<span style="color:green">${data.message}</span>`
            : `<span style="color:red">${data.error}</span>`;
          await loadTokens();
          await loadScanLogs();
        });
      }

      const res = await fetch('/api/scan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token })
      });
      const data = await res.json();
      document.getElementById('scanMsg').innerHTML = data.message
        ? `<span style="color:green">${data.message}</span>`
        : `<span style="color:red">${data.error}</span>`;
      document.getElementById('scanTokenInput').value = '';
      await loadTokens();
      await loadScanLogs();
    } catch (err) {
      document.getElementById('scanMsg').innerHTML = `<span style="color:red">Error: ${err}</span>`;
    }
  }

  async function loadTokens() {
    try {
      const endpoint = currentTab === 'unscanned' ? '/api/tokens/unscanned' : '/api/tokens/scanned';
      const res = await fetch(endpoint);
      const tokens = await res.json();
      const tbody = document.querySelector('#tokensTable tbody');
      tbody.innerHTML = '';
      const renderRow = (t) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${t.token}</td>
          <td>${t.name}</td>
          <td>${new Date(t.timestamp).toLocaleString()}</td>
          <td>${t.scanned ? '✅' : '❌'}</td>`;
        return tr;
      };
      tokens.forEach(t => tbody.appendChild(renderRow(t)));
    } catch (err) { console.error('Error loading tokens:', err); }
  }

  async function loadScanLogs() {
    try {
      const res = await fetch('/api/scan-logs');
      const logs = await res.json();
      const ul = document.getElementById('scanLogs');
      ul.innerHTML = '';
      logs.forEach(log => {
        const li = document.createElement('li');
        li.textContent = `${log.token} (${log.name}) scanned at ${new Date(log.timestamp).toLocaleString()}`;
        ul.appendChild(li);
      });
    } catch (err) { console.error('Error loading scan logs:', err); }
  }

  const btn = document.getElementById('btnScan');
  if (btn) btn.addEventListener('click', scanToken);
  const tabU = document.getElementById('tabUnscanned');
  const tabS = document.getElementById('tabScanned');
  if (tabU && tabS) {
    tabU.addEventListener('click', async () => {
      currentTab = 'unscanned';
      tabU.classList.add('active'); tabS.classList.remove('active'); await loadTokens();
    });
    tabS.addEventListener('click', async () => {
      currentTab = 'scanned';
      tabS.classList.add('active'); tabU.classList.remove('active'); await loadTokens();
    });
  }
  loadTokens();
  loadScanLogs();
});

