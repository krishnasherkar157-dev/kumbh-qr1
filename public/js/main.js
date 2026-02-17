// Home page interactions (no inline JS; CSP-friendly)
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registrationForm');
  const btnRegister = document.getElementById('btnRegister');
  const btnSubmit = document.getElementById('btnSubmitRegister');

  if (btnRegister && form) {
    btnRegister.addEventListener('click', () => {
      form.classList.add('show');
      form.style.display = 'block';
      const nameInput = document.getElementById('name');
      if (nameInput) nameInput.focus();
    });
  }

  if (btnSubmit) {
    btnSubmit.addEventListener('click', async () => {
      const name = document.getElementById('name').value;
      const dob = document.getElementById('dob').value;
      const uid = document.getElementById('uid').value;

      if (!name || !dob || !uid) {
        alert('Please fill all fields');
        return;
        }

      const uidDigitsOnly = uid.replace(/\D/g, '');
      if (uidDigitsOnly.length !== 12) {
        alert('Aadhaar must be exactly 12 digits');
        return;
      }

      const dobPattern = /^\d{4}-\d{2}-\d{2}$/;
      if (!dobPattern.test(dob)) {
        alert('DOB must be in YYYY-MM-DD format');
        return;
      }
      const d = new Date(dob);
      if (Number.isNaN(d.getTime())) {
        alert('DOB is not a valid date');
        return;
      }
      const today = new Date();
      const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      if (d > todayMid) {
        alert('DOB cannot be in the future');
        return;
      }

      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, dob, uid: uidDigitsOnly })
        });
        const data = await res.json();
        if (res.ok) {
          document.getElementById('registerMsg').innerHTML = `✅ Registered ${data.maskedName}`;
          window.location.href = `/consent?name=${encodeURIComponent(name)}&dob=${dob}&uid=${uid}`;
        } else {
          document.getElementById('registerMsg').innerHTML = `❌ Error: ${data.error}`;
        }
      } catch (e) {
        document.getElementById('registerMsg').innerHTML = `❌ Error: ${e}`;
      }
    });
  }
});


