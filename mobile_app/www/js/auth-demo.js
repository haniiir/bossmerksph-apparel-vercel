const USERS_KEY = 'bossmerksph_users';
const SESSION_KEY = 'bossmerksph_session';

const starterUsers = [
  {
    id: 1,
    username: 'adminboss',
    email: 'admin@bossmerksph.com',
    password: 'Admin123!',
    fullName: 'Bossmerksph Admin',
    phone: '0951-177-9005',
    role: 'admin',
    emailVerified: true,
    createdAt: '2026-06-25'
  },
  {
    id: 2,
    username: 'clientdemo',
    email: 'client@example.com',
    password: 'Client123!',
    fullName: 'Demo Client',
    phone: '0917-000-0000',
    role: 'customer',
    emailVerified: true,
    createdAt: '2026-06-25'
  }
];

function getUsers() {
  const stored = localStorage.getItem(USERS_KEY);
  if (!stored) {
    localStorage.setItem(USERS_KEY, JSON.stringify(starterUsers));
    return starterUsers;
  }
  try {
    return JSON.parse(stored);
  } catch {
    localStorage.setItem(USERS_KEY, JSON.stringify(starterUsers));
    return starterUsers;
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setMessage(target, type, message) {
  if (!target) return;
  target.className = `form-message ${type} show`;
  target.innerHTML = message;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateUsername(username) {
  return /^[a-zA-Z0-9_]{4,20}$/.test(username);
}

function getPasswordChecks(password) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password)
  };
}

function isStrongPassword(password) {
  const checks = getPasswordChecks(password);
  return Object.values(checks).every(Boolean);
}

function updatePasswordRules(password) {
  const rules = document.querySelectorAll('[data-rule]');
  if (!rules.length) return;
  const checks = getPasswordChecks(password);
  rules.forEach((rule) => {
    const key = rule.dataset.rule;
    rule.classList.toggle('good', Boolean(checks[key]));
  });
}

const passwordInput = document.querySelector('#password');
if (passwordInput) {
  passwordInput.addEventListener('input', () => updatePasswordRules(passwordInput.value));
  updatePasswordRules(passwordInput.value);
}

const registerForm = document.querySelector('#registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = document.querySelector('#formMessage');
    const formData = new FormData(registerForm);
    const fullName = String(formData.get('fullName') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const username = String(formData.get('username') || '').trim();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');
    const confirmPassword = String(formData.get('confirmPassword') || '');
    const agree = formData.get('agree');

    if (fullName.length < 2) return setMessage(message, 'error', 'Please enter your full name or business/contact name.');
    if (phone && !/^[0-9+\-\s]{7,20}$/.test(phone)) return setMessage(message, 'error', 'Please enter a valid contact number.');
    if (!validateUsername(username)) return setMessage(message, 'error', 'Username must be 4–20 characters. Use letters, numbers, or underscore only.');
    if (!validateEmail(email)) return setMessage(message, 'error', 'Please enter a valid email address.');
    if (!isStrongPassword(password)) return setMessage(message, 'error', 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.');
    if (password !== confirmPassword) return setMessage(message, 'error', 'Password and confirm password do not match.');
    if (!agree) return setMessage(message, 'error', 'Please agree to the account and quotation terms.');

    const users = getUsers();
    const usernameTaken = users.some((user) => user.username.toLowerCase() === username.toLowerCase());
    const emailTaken = users.some((user) => user.email === email);

    if (usernameTaken) return setMessage(message, 'error', 'This username is already taken.');
    if (emailTaken) return setMessage(message, 'error', 'This email address is already registered.');

    const newUser = {
      id: Date.now(),
      username,
      email,
      password,
      fullName,
      phone,
      role: 'customer',
      emailVerified: false,
      createdAt: new Date().toISOString().slice(0, 10)
    };

    users.push(newUser);
    saveUsers(users);

    setMessage(message, 'success', 'Account created successfully. Demo mode does not send real email codes yet. You may now log in using your username/email and password.');
    registerForm.reset();
    updatePasswordRules('');
  });
}

const loginForm = document.querySelector('#loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = document.querySelector('#formMessage');
    const formData = new FormData(loginForm);
    const identifier = String(formData.get('identifier') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');

    const users = getUsers();
    const user = users.find((account) =>
      account.email.toLowerCase() === identifier || account.username.toLowerCase() === identifier
    );

    if (!user || user.password !== password) {
      return setMessage(message, 'error', 'Invalid username/email or password. Try clientdemo / Client123! for demo access.');
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify({
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      loggedInAt: new Date().toISOString()
    }));

    setMessage(message, 'success', 'Login successful. Redirecting to customer dashboard...');
    setTimeout(() => {
      window.location.href = 'dashboard.php';
    }, 650);
  });
}

function getSession() {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

const sessionName = document.querySelector('[data-session-name]');
if (sessionName) {
  const session = getSession();
  if (!session) {
    window.location.href = 'login.php';
  } else {
    sessionName.textContent = session.fullName || session.username;
  }
}

const logoutButtons = document.querySelectorAll('[data-logout]');
logoutButtons.forEach((button) => {
  button.addEventListener('click', () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.php';
  });
});

const userTable = document.querySelector('#userTableBody');
if (userTable) {
  const rows = getUsers().map((user) => `
    <tr>
      <td>${user.id}</td>
      <td>${user.fullName}</td>
      <td>${user.username}</td>
      <td>${user.email}</td>
      <td>${user.role}</td>
      <td><span class="status-pill">${user.emailVerified ? 'Verified' : 'Pending'}</span></td>
      <td>${user.createdAt}</td>
    </tr>
  `).join('');
  userTable.innerHTML = rows;
}
