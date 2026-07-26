

'use strict';

// ── CONSTANTS ────────────────────────────────────────────────
const THEME_KEY       = 'portfolio_theme';

// ── DOM REFERENCES ───────────────────────────────────────────
const DOM = {
  themeBtn:        document.getElementById('toggle_theme'),
  themeIcon:       document.querySelector('.theme-icon'),
  body:            document.body,

  contactForm:     document.getElementById('contact_form'),
  submitBtn:       document.getElementById('contact_submit_btn'),
  nameInput:       document.getElementById('input_name'),
  emailInput:      document.getElementById('input_email'),
  msgInput:        document.getElementById('input_msg'),
  errName:         document.getElementById('err_name'),
  errEmail:        document.getElementById('err_email'),
  errMsg:          document.getElementById('err_msg'),
  contactSuccess:  document.getElementById('contact_success'),
  contactError:    document.getElementById('contact_error'),

  adminNavBtn:     document.getElementById('admin_btn'),
  adminSection:    document.getElementById('admin_login'),
  adminForm:       document.getElementById('admin_form'),
  adminLoginBtn:   document.getElementById('admin_login_btn'),
  adminEmail:      document.getElementById('admin_email'),
  adminPassword:   document.getElementById('admin_password'),
  loginError:      document.getElementById('login_error'),

  responsesSection:document.getElementById('user_responses'),
  userMessages:    document.getElementById('user_messages'),
  noResponses:     document.getElementById('no_responses'),
  logoutBtn:       document.getElementById('logout_btn'),
};

// ── THEME TOGGLE ─────────────────────────────────────────────
function applyTheme(isDark) {
  DOM.body.classList.toggle('dark-mode', isDark);
  DOM.body.classList.toggle('light-mode', !isDark);
  DOM.themeIcon.textContent = isDark ? '☾' : '☀';
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = saved !== null ? saved === 'dark' : prefersDark;
  applyTheme(isDark);
}

DOM.themeBtn.addEventListener('click', function () {
  const isDark = !DOM.body.classList.contains('dark-mode');
  applyTheme(isDark);
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
});

// ── SMOOTH NAV SCROLL ────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
  anchor.addEventListener('click', function (e) {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#admin_login') return; // handled separately below
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const navH = document.getElementById('main_nav').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 12;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  });
});

// ── CONTACT FORM: VALIDATION ────────
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function clearErrors() {
  DOM.errName.textContent  = '';
  DOM.errEmail.textContent = '';
  DOM.errMsg.textContent   = '';
}

function validateContactForm() {
  let valid = true;
  clearErrors();

  const name    = DOM.nameInput.value.trim();
  const email   = DOM.emailInput.value.trim();
  const message = DOM.msgInput.value.trim();

  if (!name) {
    DOM.errName.textContent = 'Name is required.';
    valid = false;
  } else if (name.length < 2) {
    DOM.errName.textContent = 'Name must be at least 2 characters.';
    valid = false;
  }

  if (!email) {
    DOM.errEmail.textContent = 'Email is required.';
    valid = false;
  } else if (!validateEmail(email)) {
    DOM.errEmail.textContent = 'Please enter a valid email address.';
    valid = false;
  }

  if (!message) {
    DOM.errMsg.textContent = 'Message cannot be empty.';
    valid = false;
  } else if (message.length < 10) {
    DOM.errMsg.textContent = 'Message must be at least 10 characters.';
    valid = false;
  }

  return valid;
}

// ── CONTACT FORM SUBMIT (via Formspree) ─────────
DOM.contactForm.addEventListener('submit', function (e) {
  e.preventDefault();

  if (!validateContactForm()) return;

  DOM.contactError.style.display = 'none';
  DOM.submitBtn.disabled = true;
  DOM.submitBtn.style.opacity = '0.6';

  const formData = new FormData(DOM.contactForm);
  const messageData = {
    name: DOM.nameInput.value.trim(),
    email: DOM.emailInput.value.trim(),
    message: DOM.msgInput.value.trim(),
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  };

  // Save to Firestore so it can be viewed in the admin panel.
  // Anyone can write (per security rules) — this is a public contact form.
  db.collection('messages').add(messageData).catch(function (err) {
    console.error('Firestore save failed:', err);
  });

  fetch(DOM.contactForm.action, {
    method: 'POST',
    body: formData,
    headers: { 'Accept': 'application/json' },
  })
    .then(function (response) {
      if (response.ok) {
        DOM.contactForm.reset();
        clearErrors();
        DOM.contactSuccess.textContent = '✓ Message sent! I\'ll get back to you soon.';
        DOM.contactSuccess.style.display = 'block';
        setTimeout(function () {
          DOM.contactSuccess.style.display = 'none';
        }, 5000);
      } else {
        return response.json().then(function (data) {
          const msg = (data && data.errors && data.errors.length)
            ? data.errors.map(function (err) { return err.message; }).join(', ')
            : 'Something went wrong. Please try again or email me directly.';
          throw new Error(msg);
        });
      }
    })
    .catch(function (err) {
      DOM.contactError.textContent = err.message || 'Something went wrong. Please try again.';
      DOM.contactError.style.display = 'block';
    })
    .finally(function () {
      DOM.submitBtn.disabled = false;
      DOM.submitBtn.style.opacity = '1';
    });
});

// Live validation on blur
[DOM.nameInput, DOM.emailInput, DOM.msgInput].forEach(function (field) {
  field.addEventListener('blur', function () {
    validateContactForm();
  });
  // Clear individual error on input
  field.addEventListener('input', function () {
    if (field === DOM.nameInput)  DOM.errName.textContent  = '';
    if (field === DOM.emailInput) DOM.errEmail.textContent = '';
    if (field === DOM.msgInput)   DOM.errMsg.textContent   = '';
  });
});

// ── ADMIN LOGIN SHOW ─────────────────────────────────────────
DOM.adminNavBtn.addEventListener('click', function (e) {
  e.preventDefault();
  DOM.adminSection.style.display = 'block';

  const navH = document.getElementById('main_nav').offsetHeight;
  const top = DOM.adminSection.getBoundingClientRect().top + window.scrollY - navH - 12;
  window.scrollTo({ top: top, behavior: 'smooth' });
});

// ── ADMIN FORM SUBMIT (real Firebase Auth) ────────────────────
DOM.adminForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const email = DOM.adminEmail.value.trim();
  const password = DOM.adminPassword.value;

  DOM.loginError.textContent = '';
  DOM.adminLoginBtn.disabled = true;

  auth.signInWithEmailAndPassword(email, password)
    .then(function () {
      DOM.adminForm.reset();
      DOM.adminSection.style.display = 'none';
      // showUserResponses() runs automatically via onAuthStateChanged below
    })
    .catch(function (err) {
      DOM.loginError.textContent = 'Incorrect email or password. Please try again.';
      DOM.adminPassword.value = '';
      DOM.adminPassword.focus();
    })
    .finally(function () {
      DOM.adminLoginBtn.disabled = false;
    });
});

// ── LOGOUT ───────────────────────────────────────────────────
DOM.logoutBtn.addEventListener('click', function () {
  auth.signOut();
});

// ── AUTH STATE: show/hide admin panel based on real login state ──
auth.onAuthStateChanged(function (user) {
  if (user) {
    showUserResponses();
  } else {
    DOM.responsesSection.style.display = 'none';
  }
});

// ── LOAD & RENDER MESSAGES FROM FIRESTORE (admin only, per security rules) ──
function showUserResponses() {
  DOM.responsesSection.style.display = 'block';
  DOM.userMessages.innerHTML = '';
  DOM.noResponses.textContent = 'Loading messages…';
  DOM.noResponses.style.display = 'block';

  db.collection('messages').orderBy('createdAt', 'desc').get()
    .then(function (snapshot) {
      if (snapshot.empty) {
        DOM.noResponses.textContent = 'No messages yet.';
        DOM.noResponses.style.display = 'block';
        return;
      }
      DOM.noResponses.style.display = 'none';
      snapshot.forEach(function (doc, idx) {
        const card = renderMessage(doc.data());
        card.style.animationDelay = (idx * 0.06) + 's';
        DOM.userMessages.appendChild(card);
      });
    })
    .catch(function (err) {
      DOM.noResponses.textContent = 'Could not load messages: ' + err.message;
      DOM.noResponses.style.display = 'block';
    });

  const navH = document.getElementById('main_nav').offsetHeight;
  const top  = DOM.responsesSection.getBoundingClientRect().top + window.scrollY - navH - 12;
  window.scrollTo({ top: top, behavior: 'smooth' });
}

function renderMessage(data) {
  const card = document.createElement('div');
  card.className = 'message-card';

  const dateStr = data.createdAt && data.createdAt.toDate
    ? data.createdAt.toDate().toLocaleString()
    : '';

  card.innerHTML = `
    <div class="message-card-top">
      <div>
        <div class="message-card-name">${escapeHTML(data.name)}</div>
        <div class="message-card-email">${escapeHTML(data.email)}</div>
      </div>
      <div class="message-card-date">${escapeHTML(dateStr)}</div>
    </div>
    <div class="message-card-body">${escapeHTML(data.message)}</div>
  `;

  return card;
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(String(str || '')));
  return div.innerHTML;
}

// ── INIT ─────────────────────────────────────────────────────
initTheme();
