/* ============================================================
   OWLCP — Application Controller
   Routing, state management, localStorage persistence
   ============================================================ */

const App = (() => {
  // ---- State Store ----
  const STORAGE_KEY = 'owlcp_state';
  let state = {};
  let analysisResults = null;

  // ============================================================
  // STATE MANAGEMENT
  // ============================================================

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) state = JSON.parse(saved);
    } catch (e) {
      console.warn('OWLCP: Could not load state', e);
      state = {};
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('OWLCP: Could not save state', e);
    }
  }

  function getState(key) {
    return state[key];
  }

  function setState(key, value) {
    state[key] = value;
    saveState();
  }

  // ============================================================
  // AUTH
  // ============================================================

  function showAuthModal(mode) {
    const modal = document.getElementById('auth-modal');
    const registerForm = document.getElementById('register-form');
    const loginForm = document.getElementById('login-form');

    modal.classList.add('active');

    if (mode === 'login') {
      registerForm.classList.add('hidden');
      loginForm.classList.remove('hidden');
    } else {
      loginForm.classList.add('hidden');
      registerForm.classList.remove('hidden');
    }
  }

  function closeAuthModal() {
    document.getElementById('auth-modal').classList.remove('active');
  }

  function handleRegister(e) {
    e.preventDefault();

    const user = {
      name: document.getElementById('reg-name').value.trim(),
      email: document.getElementById('reg-email').value.trim(),
      age: parseInt(document.getElementById('reg-age').value),
      gender: document.getElementById('reg-gender').value,
      experience: document.getElementById('reg-experience').value,
      currentWeight: parseFloat(document.getElementById('reg-current-weight').value),
      targetWeight: parseFloat(document.getElementById('reg-target-weight').value),
      joinedAt: new Date().toISOString(),
    };

    setState('user', user);
    setState('loggedIn', true);
    closeAuthModal();
    enterApp();
  }

  function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();

    // Check if user exists with that email
    const existingUser = getState('user');
    if (existingUser && existingUser.email === email) {
      setState('loggedIn', true);
      closeAuthModal();
      enterApp();
    } else {
      // Create a basic user
      setState('user', { name: 'Researcher', email, joinedAt: new Date().toISOString() });
      setState('loggedIn', true);
      closeAuthModal();
      enterApp();
    }
  }

  function enterApp() {
    document.getElementById('landing-page').classList.add('hidden');
    document.getElementById('app-layout').classList.remove('hidden');

    const user = getState('user') || {};
    document.getElementById('user-display-name').textContent = user.name || 'Participant';
    document.getElementById('user-avatar').textContent = (user.name || 'P').charAt(0).toUpperCase();

    updateDashboard();
    AICoach.init();

    // Restore assessment statuses
    ['utaut2', 'srebq', 'gad2', 'phq2'].forEach(key => {
      if (getState(`survey_${key}_complete`)) {
        const dot = document.getElementById(`status-${key}`);
        if (dot) { dot.classList.remove('incomplete'); dot.classList.add('complete'); }
      }
    });

    // If demo data was previously loaded, re-run analysis
    const demoData = getState('demoData');
    if (demoData) {
      analysisResults = SEMAnalysis.runFullAnalysis(demoData);
      SEMAnalysis.renderAll(analysisResults);
    }
  }

  // ============================================================
  // NAVIGATION
  // ============================================================

  function navigate(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    // Show target
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-view') === viewName);
    });

    // Special: reset assessments to hub when navigating
    if (viewName === 'assessments') {
      document.getElementById('assessment-hub').classList.remove('hidden');
      document.getElementById('survey-active-area').classList.add('hidden');
      document.getElementById('survey-results-area').classList.add('hidden');
    }

    // Special: init coach
    if (viewName === 'coach') {
      AICoach.init();
    }

    // Close mobile sidebar
    document.getElementById('sidebar').classList.remove('open');

    // Update URL hash
    window.location.hash = viewName;
  }

  function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
  }

  // ============================================================
  // SEM TAB SWITCHING
  // ============================================================

  function switchSemTab(panelName) {
    document.querySelectorAll('.sem-tab').forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-panel') === panelName);
    });
    document.querySelectorAll('.sem-panel').forEach(p => {
      p.classList.toggle('active', p.id === `panel-${panelName}`);
    });
  }

  // ============================================================
  // DASHBOARD
  // ============================================================

  function updateDashboard() {
    const user = getState('user') || {};

    // Goal progress
    if (user.currentWeight && user.targetWeight) {
      const totalToLose = user.currentWeight - user.targetWeight;
      const progress = totalToLose > 0 ? Math.min(100, Math.round((0 / totalToLose) * 100)) : 0;
      document.getElementById('stat-goal-progress').textContent = `${progress}%`;
    }

    // Assessments completed
    let completed = 0;
    ['utaut2', 'srebq', 'gad2', 'phq2'].forEach(key => {
      if (getState(`survey_${key}_complete`)) completed++;
    });
    document.getElementById('stat-assessments').textContent = `${completed}/4`;

    // Coaching sessions
    const sessions = getState('coachSessions') || 0;
    document.getElementById('stat-sessions').textContent = sessions;

    // Engagement score
    const engagement = Math.min(100, (completed * 15) + (sessions * 5));
    document.getElementById('stat-engagement').textContent = engagement > 0 ? engagement : '--';

    // Recent activity
    const activities = getState('activities') || [];
    const activityDiv = document.getElementById('recent-activity');
    if (activities.length > 0) {
      activityDiv.innerHTML = activities.slice(-5).reverse().map(a =>
        `<div style="padding:8px 0;border-bottom:1px solid var(--border-subtle);font-size:0.85rem;display:flex;justify-content:space-between;">
          <span>${a.text}</span>
          <span class="text-muted text-xs">${new Date(a.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>`
      ).join('');
    }
  }

  function logActivity(text) {
    const activities = getState('activities') || [];
    activities.push({ text, time: new Date().toISOString() });
    setState('activities', activities);
  }

  // ============================================================
  // DEMO DATA
  // ============================================================

  function generateDemoData() {
    const btn = event.target;
    btn.disabled = true;
    btn.textContent = '⏳ Generating 200 responses...';

    setTimeout(() => {
      const data = SEMAnalysis.generateDemoData(200);
      setState('demoData', data);

      // Run full analysis
      analysisResults = SEMAnalysis.runFullAnalysis(data);
      SEMAnalysis.renderAll(analysisResults);

      btn.textContent = '✓ Demo data loaded!';
      btn.style.borderColor = 'var(--accent-primary)';
      btn.style.color = 'var(--accent-primary)';

      logActivity('Loaded 200 simulated survey responses');
      logActivity('Ran SEM analysis — normality, reliability, validity');
      updateDashboard();

      // Navigate to analysis
      setTimeout(() => navigate('analysis'), 800);
    }, 500);
  }

  // ============================================================
  // INITIALIZATION
  // ============================================================

  function init() {
    loadState();

    // Check if already logged in
    if (getState('loggedIn')) {
      enterApp();
    }

    // Hash-based routing
    const hash = window.location.hash.replace('#', '');
    if (hash && getState('loggedIn')) {
      navigate(hash);
    }

    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '');
      if (h && getState('loggedIn')) navigate(h);
    });
  }

  // Boot
  document.addEventListener('DOMContentLoaded', init);

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {
    getState,
    setState,
    showAuthModal,
    closeAuthModal,
    handleRegister,
    handleLogin,
    navigate,
    toggleSidebar,
    switchSemTab,
    updateDashboard,
    logActivity,
    generateDemoData,
  };
})();
