/* ============================================================
   OWLCP — Survey Engine
   Implements UTAUT2, SREBQ, GAD-2, PHQ-2 instruments
   ============================================================ */

const SurveyEngine = (() => {
  // ---- State ----
  let currentSurvey = null;
  let currentIndex = 0;
  let responses = {};

  // ============================================================
  // INSTRUMENT DEFINITIONS
  // ============================================================

  const INSTRUMENTS = {
    // ================== UTAUT2 ==================
    utaut2: {
      name: 'UTAUT2',
      fullName: 'Unified Theory of Acceptance and Use of Technology 2',
      description: 'Adapted for AI-assisted weight loss coaching app (Venkatesh, Thong & Xu, 2012)',
      scaleType: 'likert7',
      constructs: ['PE', 'EE', 'SI', 'FC', 'HM', 'PV', 'HT', 'BI'],
      items: [
        // Performance Expectancy (PE)
        { id: 'PE1', construct: 'PE', constructLabel: 'Performance Expectancy', text: 'I find the AI weight loss coaching app useful in my daily life.' },
        { id: 'PE2', construct: 'PE', constructLabel: 'Performance Expectancy', text: 'Using the AI coaching app increases my chances of achieving weight loss goals.' },
        { id: 'PE3', construct: 'PE', constructLabel: 'Performance Expectancy', text: 'The AI coaching app helps me accomplish my health tasks more quickly.' },
        { id: 'PE4', construct: 'PE', constructLabel: 'Performance Expectancy', text: 'Using the AI coaching app increases my productivity in managing my weight.' },
        // Effort Expectancy (EE)
        { id: 'EE1', construct: 'EE', constructLabel: 'Effort Expectancy', text: 'Learning how to use the AI coaching app is easy for me.' },
        { id: 'EE2', construct: 'EE', constructLabel: 'Effort Expectancy', text: 'My interaction with the AI coaching app is clear and understandable.' },
        { id: 'EE3', construct: 'EE', constructLabel: 'Effort Expectancy', text: 'I find the AI coaching app easy to use.' },
        { id: 'EE4', construct: 'EE', constructLabel: 'Effort Expectancy', text: 'It is easy for me to become skilful at using the AI coaching app.' },
        // Social Influence (SI)
        { id: 'SI1', construct: 'SI', constructLabel: 'Social Influence', text: 'People who are important to me think I should use the AI coaching app.' },
        { id: 'SI2', construct: 'SI', constructLabel: 'Social Influence', text: 'People who influence my behaviour think I should use the AI coaching app.' },
        { id: 'SI3', construct: 'SI', constructLabel: 'Social Influence', text: 'People whose opinions I value prefer that I use the AI coaching app.' },
        // Facilitating Conditions (FC)
        { id: 'FC1', construct: 'FC', constructLabel: 'Facilitating Conditions', text: 'I have the resources necessary to use the AI coaching app.' },
        { id: 'FC2', construct: 'FC', constructLabel: 'Facilitating Conditions', text: 'I have the knowledge necessary to use the AI coaching app.' },
        { id: 'FC3', construct: 'FC', constructLabel: 'Facilitating Conditions', text: 'The AI coaching app is compatible with other technologies I use.' },
        { id: 'FC4', construct: 'FC', constructLabel: 'Facilitating Conditions', text: 'I can get help from others when I have difficulties using the AI coaching app.' },
        // Hedonic Motivation (HM)
        { id: 'HM1', construct: 'HM', constructLabel: 'Hedonic Motivation', text: 'Using the AI coaching app is fun.' },
        { id: 'HM2', construct: 'HM', constructLabel: 'Hedonic Motivation', text: 'Using the AI coaching app is enjoyable.' },
        { id: 'HM3', construct: 'HM', constructLabel: 'Hedonic Motivation', text: 'Using the AI coaching app is very entertaining.' },
        // Price Value (PV)
        { id: 'PV1', construct: 'PV', constructLabel: 'Price Value', text: 'The AI coaching app is reasonably priced.' },
        { id: 'PV2', construct: 'PV', constructLabel: 'Price Value', text: 'The AI coaching app is a good value for the money.' },
        { id: 'PV3', construct: 'PV', constructLabel: 'Price Value', text: 'At the current price, the AI coaching app provides a good value.' },
        // Habit (HT)
        { id: 'HT1', construct: 'HT', constructLabel: 'Habit', text: 'The use of the AI coaching app has become a habit for me.' },
        { id: 'HT2', construct: 'HT', constructLabel: 'Habit', text: 'I am addicted to using the AI coaching app.' },
        { id: 'HT3', construct: 'HT', constructLabel: 'Habit', text: 'I must use the AI coaching app.' },
        { id: 'HT4', construct: 'HT', constructLabel: 'Habit', text: 'Using the AI coaching app has become natural to me.' },
        // Behavioral Intention (BI)
        { id: 'BI1', construct: 'BI', constructLabel: 'Behavioral Intention', text: 'I intend to continue using the AI coaching app in the future.' },
        { id: 'BI2', construct: 'BI', constructLabel: 'Behavioral Intention', text: 'I will always try to use the AI coaching app in my daily life.' },
        { id: 'BI3', construct: 'BI', constructLabel: 'Behavioral Intention', text: 'I plan to continue to use the AI coaching app frequently.' },
      ]
    },

    // ================== SREBQ ==================
    srebq: {
      name: 'SREBQ',
      fullName: 'Self-Regulation of Eating Behaviour Questionnaire',
      description: 'Measures capacity to regulate eating behaviour (Kliemann et al., 2016)',
      scaleType: 'likert5',
      constructs: ['SRE'],
      items: [
        { id: 'SRE1', construct: 'SRE', constructLabel: 'Self-Regulation of Eating', text: 'I am able to resist eating something unhealthy if I put my mind to it.' },
        { id: 'SRE2', construct: 'SRE', constructLabel: 'Self-Regulation of Eating', text: 'I find it difficult to break unhealthy eating habits.' , reversed: true },
        { id: 'SRE3', construct: 'SRE', constructLabel: 'Self-Regulation of Eating', text: 'I usually achieve my eating goals that I set for myself.' },
        { id: 'SRE4', construct: 'SRE', constructLabel: 'Self-Regulation of Eating', text: 'I am able to manage my eating to keep my weight healthy.' },
        { id: 'SRE5', construct: 'SRE', constructLabel: 'Self-Regulation of Eating', text: 'If I am tempted to eat something unhealthy, I can usually find ways to overcome the temptation.' },
      ]
    },

    // ================== GAD-2 ==================
    gad2: {
      name: 'GAD-2',
      fullName: 'Generalised Anxiety Disorder 2-Item Scale',
      description: 'Ultra-brief anxiety screening — over the past 2 weeks (Kroenke et al., 2007)',
      scaleType: 'frequency',
      constructs: ['GAD'],
      items: [
        { id: 'GAD1', construct: 'GAD', constructLabel: 'Anxiety Screening', text: 'Over the last 2 weeks, how often have you been bothered by feeling nervous, anxious, or on edge?' },
        { id: 'GAD2', construct: 'GAD', constructLabel: 'Anxiety Screening', text: 'Over the last 2 weeks, how often have you been bothered by not being able to stop or control worrying?' },
      ]
    },

    // ================== PHQ-2 ==================
    phq2: {
      name: 'PHQ-2',
      fullName: 'Patient Health Questionnaire 2-Item Scale',
      description: 'Ultra-brief depression screening — over the past 2 weeks (Kroenke et al., 2003)',
      scaleType: 'frequency',
      constructs: ['PHQ'],
      items: [
        { id: 'PHQ1', construct: 'PHQ', constructLabel: 'Depression Screening', text: 'Over the last 2 weeks, how often have you been bothered by little interest or pleasure in doing things?' },
        { id: 'PHQ2', construct: 'PHQ', constructLabel: 'Depression Screening', text: 'Over the last 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?' },
      ]
    }
  };

  // ============================================================
  // SCALE RENDERERS
  // ============================================================

  function renderLikert7(item) {
    const labels = [
      'Strongly Disagree', 'Disagree', 'Somewhat Disagree', 'Neutral',
      'Somewhat Agree', 'Agree', 'Strongly Agree'
    ];
    const currentVal = responses[item.id];
    return `
      <div class="likert-scale">
        ${labels.map((label, i) => `
          <div class="likert-option ${currentVal === (i + 1) ? 'selected' : ''}" onclick="SurveyEngine.selectOption('${item.id}', ${i + 1})">
            <div class="likert-value">${i + 1}</div>
            <div class="likert-label">${label}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderLikert5(item) {
    const labels = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];
    const currentVal = responses[item.id];
    return `
      <div class="likert-scale">
        ${labels.map((label, i) => `
          <div class="likert-option ${currentVal === (i + 1) ? 'selected' : ''}" onclick="SurveyEngine.selectOption('${item.id}', ${i + 1})">
            <div class="likert-value">${i + 1}</div>
            <div class="likert-label">${label}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderFrequency(item) {
    const options = [
      { score: 0, label: 'Not at all' },
      { score: 1, label: 'Several days' },
      { score: 2, label: 'More than half the days' },
      { score: 3, label: 'Nearly every day' },
    ];
    const currentVal = responses[item.id];
    return `
      <div class="frequency-scale">
        ${options.map(opt => `
          <div class="frequency-option ${currentVal === opt.score ? 'selected' : ''}" onclick="SurveyEngine.selectOption('${item.id}', ${opt.score})">
            <div class="freq-radio"></div>
            <div class="freq-label">${opt.label}</div>
            <div class="freq-score">${opt.score}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ============================================================
  // CORE ENGINE
  // ============================================================

  function start(surveyKey) {
    currentSurvey = surveyKey;
    currentIndex = 0;
    responses = {};

    // Load any existing responses
    const saved = App.getState(`survey_${surveyKey}`);
    if (saved) responses = { ...saved };

    document.getElementById('assessment-hub').classList.add('hidden');
    document.getElementById('survey-results-area').classList.add('hidden');
    document.getElementById('survey-active-area').classList.remove('hidden');

    renderQuestion();
  }

  function renderQuestion() {
    const instrument = INSTRUMENTS[currentSurvey];
    const item = instrument.items[currentIndex];
    const total = instrument.items.length;

    // Update progress
    const pct = ((currentIndex + 1) / total * 100).toFixed(0);
    document.getElementById('survey-progress-fill').style.width = pct + '%';
    document.getElementById('survey-progress-count').textContent = `${currentIndex + 1} / ${total}`;
    document.getElementById('survey-section-label').textContent = `${instrument.name} — ${item.constructLabel}`;
    document.getElementById('survey-badge').textContent = instrument.name;

    // Render scale based on type
    let scaleHTML = '';
    if (instrument.scaleType === 'likert7') scaleHTML = renderLikert7(item);
    else if (instrument.scaleType === 'likert5') scaleHTML = renderLikert5(item);
    else if (instrument.scaleType === 'frequency') scaleHTML = renderFrequency(item);

    const card = document.getElementById('survey-question-card');
    card.innerHTML = `
      <div class="survey-question-number">Question ${currentIndex + 1} of ${total}</div>
      <div class="survey-question-text">${item.text}</div>
      ${scaleHTML}
    `;
    // Re-animate
    card.style.animation = 'none';
    card.offsetHeight; // reflow
    card.style.animation = 'fadeInUp 0.4s ease-out';

    // Update nav buttons
    document.getElementById('survey-prev-btn').style.visibility = currentIndex === 0 ? 'hidden' : 'visible';
    const nextBtn = document.getElementById('survey-next-btn');
    nextBtn.textContent = currentIndex === total - 1 ? 'Complete ✓' : 'Next →';
  }

  function selectOption(itemId, value) {
    responses[itemId] = value;
    // Re-render to show selection
    renderQuestion();
    // Auto-advance after brief delay
    setTimeout(() => {
      if (currentIndex < INSTRUMENTS[currentSurvey].items.length - 1) {
        next();
      }
    }, 400);
  }

  function next() {
    const instrument = INSTRUMENTS[currentSurvey];
    const item = instrument.items[currentIndex];

    // Validate response exists
    if (responses[item.id] === undefined) {
      // Shake effect
      const card = document.getElementById('survey-question-card');
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = 'fadeInUp 0.2s ease-out';
      return;
    }

    if (currentIndex < instrument.items.length - 1) {
      currentIndex++;
      renderQuestion();
    } else {
      completeSurvey();
    }
  }

  function prev() {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  }

  function completeSurvey() {
    const instrument = INSTRUMENTS[currentSurvey];

    // Save responses
    App.setState(`survey_${currentSurvey}`, responses);
    App.setState(`survey_${currentSurvey}_complete`, true);

    // Update assessment card status
    const statusDot = document.getElementById(`status-${currentSurvey}`);
    if (statusDot) {
      statusDot.classList.remove('incomplete');
      statusDot.classList.add('complete');
    }

    // Calculate scores per construct
    const scores = {};
    instrument.constructs.forEach(c => {
      const items = instrument.items.filter(i => i.construct === c);
      const vals = items.map(i => {
        let v = responses[i.id];
        if (i.reversed) {
          const max = instrument.scaleType === 'likert7' ? 7 : instrument.scaleType === 'likert5' ? 5 : 3;
          v = max + 1 - v;
        }
        return v;
      });
      scores[c] = {
        mean: (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2),
        items: vals,
        label: items[0].constructLabel
      };
    });

    // Show results
    showResults(instrument, scores);

    // Log activity
    App.logActivity(`Completed ${instrument.name} assessment`);
    App.updateDashboard();
  }

  function showResults(instrument, scores) {
    document.getElementById('survey-active-area').classList.add('hidden');
    document.getElementById('survey-results-area').classList.remove('hidden');

    let html = `
      <div class="glass-card mb-lg">
        <div class="glass-card-header">
          <h3>${instrument.name} Results</h3>
          <button class="btn btn-sm btn-secondary" onclick="SurveyEngine.backToHub()">← Back to Assessments</button>
        </div>
        <p class="text-muted text-sm mb-lg">${instrument.fullName} — ${instrument.description}</p>
    `;

    // Score cards
    html += '<div class="results-grid">';
    Object.entries(scores).forEach(([key, data]) => {
      // For GAD/PHQ, add clinical interpretation
      let extra = '';
      if ((currentSurvey === 'gad2' || currentSurvey === 'phq2') && data.items) {
        const total = data.items.reduce((a, b) => a + b, 0);
        const label = total >= 3 ? 'Positive Screen' : 'Negative Screen';
        const cls = total >= 3 ? 'red' : 'green';
        extra = `<div class="traffic-light ${cls} mt-sm">${total >= 3 ? '⚠' : '✓'} ${label} (${total}/6)</div>`;
      }
      html += `
        <div class="result-item">
          <div class="result-label">${data.label}</div>
          <div class="result-value">${data.mean}</div>
          ${extra}
        </div>
      `;
    });
    html += '</div>';

    // Radar chart placeholder for UTAUT2
    if (currentSurvey === 'utaut2') {
      html += `
        <div class="radar-chart-container">
          <canvas id="utaut2-radar" width="400" height="400"></canvas>
        </div>
      `;
    }

    html += '</div>';
    document.getElementById('survey-results-content').innerHTML = html;

    // Draw radar chart if UTAUT2
    if (currentSurvey === 'utaut2') {
      setTimeout(() => drawRadarChart(scores), 100);
    }
  }

  function drawRadarChart(scores) {
    const canvas = document.getElementById('utaut2-radar');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;
    const R = Math.min(cx, cy) - 60;

    const labels = Object.keys(scores);
    const values = labels.map(k => parseFloat(scores[k].mean));
    const maxVal = 7; // 7-point Likert
    const n = labels.length;

    ctx.clearRect(0, 0, W, H);

    // Draw grid
    for (let level = 1; level <= 5; level++) {
      const r = (R * level) / 5;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw spokes
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(angle), cy + R * Math.sin(angle));
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.stroke();
    }

    // Draw data polygon
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      const r = (R * values[idx]) / maxVal;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw dots and labels
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      const r = (R * values[i]) / maxVal;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);

      // Dot
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();

      // Label
      const lx = cx + (R + 30) * Math.cos(angle);
      const ly = cy + (R + 30) * Math.sin(angle);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${labels[i]} (${values[i].toFixed(1)})`, lx, ly);
    }
  }

  function backToHub() {
    document.getElementById('survey-active-area').classList.add('hidden');
    document.getElementById('survey-results-area').classList.add('hidden');
    document.getElementById('assessment-hub').classList.remove('hidden');
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {
    start,
    selectOption,
    next,
    prev,
    backToHub,
    INSTRUMENTS,
    getResponses: (surveyKey) => App.getState(`survey_${surveyKey}`) || {},
    isComplete: (surveyKey) => !!App.getState(`survey_${surveyKey}_complete`),
  };
})();
