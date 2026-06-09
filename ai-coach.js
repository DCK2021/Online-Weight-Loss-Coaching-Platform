/* ============================================================
   OWLCP — AI Coaching Engine
   Personalised weight loss coaching conversation system
   ============================================================ */

const AICoach = (() => {
  let sessionCount = 0;

  // ============================================================
  // KNOWLEDGE BASE — Coaching advice by category
  // ============================================================

  const ADVICE = {
    nutrition: [
      { text: "Great question about nutrition! Based on current evidence, a moderate caloric deficit of 500 kcal/day can lead to sustainable weight loss of ~0.5 kg/week. Focus on whole foods: lean proteins, fibrous vegetables, and complex carbohydrates.", tips: ["Fill half your plate with vegetables", "Choose lean proteins at every meal", "Stay hydrated — aim for 2–3 litres of water daily"] },
      { text: "Let's talk about mindful eating portions. Research shows that using smaller plates (23cm vs 28cm) can reduce intake by up to 30% without feeling deprived. Also, eating slowly allows your satiety hormones (leptin) to activate — try putting your fork down between bites.", tips: ["Use the 'hand portion' method: palm = protein, fist = carbs, thumb = fats", "Eat without screens to improve awareness", "Chew each bite 15–20 times"] },
      { text: "Meal prepping is one of the strongest predictors of dietary adherence. Set aside 2 hours on Sunday to prepare 4–5 days of meals. Focus on batch-cooking proteins and grains, then add fresh vegetables daily for variety.", tips: ["Cook 2 protein sources and 2 grain bases weekly", "Pre-cut vegetables for quick assembly", "Store meals in portion-controlled containers"] },
      { text: "Here's a science-backed approach to snacking: Pair a protein with a fibre source for sustained energy. Examples include Greek yogurt with berries, apple slices with almond butter, or hummus with carrots. This combination keeps blood sugar stable and reduces cravings.", tips: ["Keep healthy snacks visible and accessible", "Pre-portion snacks into 150-calorie packs", "Avoid snacking from original packaging"] },
    ],

    exercise: [
      { text: "For sustainable weight loss, the WHO recommends 150–300 minutes of moderate-intensity aerobic activity per week, plus muscle-strengthening activities 2+ days. Start with where you are — even 10-minute walks after meals improve insulin sensitivity!", tips: ["Start with 3×20-min walks per week", "Add bodyweight exercises: squats, push-ups, planks", "Track steps — aim to increase by 500 each week"] },
      { text: "Resistance training is crucial for weight loss! It preserves lean muscle mass during caloric deficit, which keeps your metabolic rate higher. Aim for compound movements that work multiple muscle groups simultaneously.", tips: ["Squats, deadlifts, rows, and presses are foundational", "Start with bodyweight, then add resistance bands or weights", "2–3 sessions per week with 48 hours recovery between"] },
      { text: "NEAT (Non-Exercise Activity Thermogenesis) accounts for 15–30% of daily calorie expenditure. Simple changes like standing desks, taking stairs, parking farther away, and walking meetings can add 200–400 extra calories burned per day.", tips: ["Stand for phone calls", "Take stairs instead of lifts", "Walk during lunch breaks", "Stretch every 30 minutes"] },
    ],

    motivation: [
      { text: "You're doing amazing by being here! Research on self-determination theory shows that motivation is strongest when it comes from within — focus on how healthy habits make you FEEL rather than just the number on the scale.", tips: ["Celebrate non-scale victories (energy, sleep, mood)", "Write down 3 things you're grateful for daily", "Focus on adding healthy habits, not removing pleasures"] },
      { text: "Setbacks are a NORMAL part of the journey. The most successful weight loss maintainers aren't those who never slip — they're the ones who recover quickly. If you have an off-day, simply return to your routine at the very next meal.", tips: ["No single meal will make or break your progress", "Replace 'all-or-nothing' thinking with 'always something'", "Track patterns, not perfection"] },
      { text: "Let's set SMART goals for this week. Instead of 'lose weight', try something specific and achievable: 'Walk 20 minutes after dinner 4 times this week' or 'Eat 3 servings of vegetables today'. Small wins compound into major results.", tips: ["Write down 2–3 specific weekly goals", "Review and celebrate achievements each Sunday", "Adjust goals based on what worked and what didn't"] },
    ],

    progress: [
      { text: "Let me review your progress! Weight fluctuates 1–3 kg daily due to water retention, glycogen stores, and digestion. For accurate tracking, weigh yourself under the same conditions (morning, after bathroom, before food) and track the 7-day moving average.", tips: ["Weigh at the same time daily", "Use weekly averages, not daily numbers", "Take body measurements monthly for a fuller picture"] },
      { text: "Remember that the scale only tells part of the story. Body composition changes (losing fat, gaining muscle) can mask progress on the scale. If your clothes fit better, you have more energy, and you're sleeping well — you're making progress!", tips: ["Take progress photos monthly", "Note how clothes fit differently", "Track energy levels and mood alongside weight"] },
    ],

    mindfulness: [
      { text: "Emotional eating is one of the biggest challenges in weight management. Your SREBQ score helps us understand your self-regulation patterns. Let's work on recognising emotional hunger vs. physical hunger.", tips: ["Ask: Am I hungry, or am I stressed/bored/sad?", "Practice the 5-minute pause — wait 5 minutes before acting on a craving", "Keep a food-mood diary to spot patterns"] },
      { text: "Mindful eating meditation: Before your next meal, take 3 deep breaths. Look at your food, appreciate the colours and aromas. Take the first bite slowly, noticing texture and flavour. This practice activates your parasympathetic nervous system and improves digestion.", tips: ["Start with one mindful meal per day", "Remove distractions during meals", "Notice when you feel 80% full — that's your signal to pause"] },
      { text: "Stress management is directly linked to weight — cortisol promotes visceral fat storage. Your GAD-2 and PHQ-2 scores give us insight into your mental well-being. Let's incorporate stress-reduction techniques that also support weight management.", tips: ["Practice box breathing: 4s inhale, 4s hold, 4s exhale, 4s hold", "Try 10-minute guided meditation apps", "Nature walks combine exercise with stress reduction"] },
    ],

    greeting: [
      { text: "Hello! 👋 I'm your OWLCP AI coach. I'm here to provide personalised weight loss guidance based on your assessment profile. What would you like to work on today?", tips: [] },
    ],

    default: [
      { text: "That's a great question! While I focus on evidence-based weight management coaching, I can help you with nutrition guidance, exercise planning, motivation strategies, progress tracking, and mindful eating techniques. What area would you like to explore?", tips: [] },
    ]
  };

  // ============================================================
  // PERSONALISATION ENGINE
  // ============================================================

  function getPersonalisedContext() {
    const user = App.getState('user') || {};
    const srebqData = App.getState('survey_srebq');
    const gad2Data = App.getState('survey_gad2');
    const phq2Data = App.getState('survey_phq2');

    const context = {
      name: user.name || 'there',
      currentWeight: user.currentWeight || null,
      targetWeight: user.targetWeight || null,
      srebqScore: null,
      gad2Score: null,
      phq2Score: null,
      needsMentalHealthAwareness: false,
      lowSelfRegulation: false,
    };

    if (srebqData) {
      const vals = Object.values(srebqData);
      context.srebqScore = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
      context.lowSelfRegulation = context.srebqScore < 3;
    }

    if (gad2Data) {
      context.gad2Score = Object.values(gad2Data).reduce((a, b) => a + b, 0);
      if (context.gad2Score >= 3) context.needsMentalHealthAwareness = true;
    }

    if (phq2Data) {
      context.phq2Score = Object.values(phq2Data).reduce((a, b) => a + b, 0);
      if (context.phq2Score >= 3) context.needsMentalHealthAwareness = true;
    }

    return context;
  }

  function generatePersonalisedPrefix() {
    const ctx = getPersonalisedContext();
    let prefix = '';

    if (ctx.currentWeight && ctx.targetWeight) {
      const diff = (ctx.currentWeight - ctx.targetWeight).toFixed(1);
      if (diff > 0) {
        prefix += `Based on your goal to lose ${diff} kg, `;
      }
    }

    if (ctx.lowSelfRegulation) {
      prefix += `I notice your eating self-regulation score suggests you might benefit from structured meal planning. `;
    }

    if (ctx.needsMentalHealthAwareness) {
      prefix += `I want to be mindful of your well-being — please remember that professional mental health support is always available. `;
    }

    return prefix;
  }

  // ============================================================
  // CHAT INTERFACE
  // ============================================================

  function init() {
    const messagesDiv = document.getElementById('chat-messages');
    if (messagesDiv && messagesDiv.children.length === 0) {
      const greeting = ADVICE.greeting[0];
      addCoachMessage(greeting.text);
    }
  }

  function addCoachMessage(text, tips = []) {
    const messagesDiv = document.getElementById('chat-messages');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    let tipsHTML = '';
    if (tips && tips.length > 0) {
      tipsHTML = `<div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.06);">
        <div style="font-size:0.7rem;color:#64748b;margin-bottom:6px;font-weight:600;">💡 ACTION ITEMS:</div>
        ${tips.map(t => `<div style="font-size:0.8rem;color:#94a3b8;padding:3px 0;">• ${t}</div>`).join('')}
      </div>`;
    }

    const messageEl = document.createElement('div');
    messageEl.className = 'message coach';
    messageEl.innerHTML = `
      <div>${text}</div>
      ${tipsHTML}
      <div class="message-time">${time}</div>
    `;
    messagesDiv.appendChild(messageEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  function addUserMessage(text) {
    const messagesDiv = document.getElementById('chat-messages');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const messageEl = document.createElement('div');
    messageEl.className = 'message user';
    messageEl.innerHTML = `
      <div>${text}</div>
      <div class="message-time">${time}</div>
    `;
    messagesDiv.appendChild(messageEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  function categoriseInput(text) {
    const lower = text.toLowerCase();
    if (/nutri|food|eat|diet|meal|calorie|protein|carb|fat|snack|portion/.test(lower)) return 'nutrition';
    if (/exercis|workout|run|walk|gym|train|step|fitness|sport|active/.test(lower)) return 'exercise';
    if (/motiv|stuck|hard|help|can't|give up|struggle|fail|quit|tired/.test(lower)) return 'motivation';
    if (/progress|weight|lost|gain|scale|measur|track|result/.test(lower)) return 'progress';
    if (/stress|anxi|depress|mood|emotion|feel|mental|mindful|meditat|calm/.test(lower)) return 'mindfulness';
    if (/hello|hi|hey|good morning|good evening/.test(lower)) return 'greeting';
    return 'default';
  }

  function sendMessage() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    addUserMessage(text);
    input.value = '';
    sessionCount++;

    // Typing indicator
    const typingEl = document.createElement('div');
    typingEl.className = 'message coach';
    typingEl.id = 'typing-indicator';
    typingEl.innerHTML = '<div style="color:var(--text-muted);">● ● ●</div>';
    typingEl.style.animation = 'pulse 1s infinite';
    document.getElementById('chat-messages').appendChild(typingEl);

    // Simulate thinking delay
    setTimeout(() => {
      const indicator = document.getElementById('typing-indicator');
      if (indicator) indicator.remove();

      const category = categoriseInput(text);
      const pool = ADVICE[category];
      const advice = pool[Math.floor(Math.random() * pool.length)];
      const prefix = generatePersonalisedPrefix();
      const fullText = prefix ? prefix + advice.text : advice.text;

      addCoachMessage(fullText, advice.tips);
      App.setState('coachSessions', sessionCount);
      App.updateDashboard();
    }, 800 + Math.random() * 700);
  }

  function quickAction(category) {
    const prompts = {
      nutrition: "Can you give me some nutrition tips for weight loss?",
      exercise: "What exercise plan do you recommend for me?",
      motivation: "I need some motivation to keep going.",
      progress: "How is my weight loss progress looking?",
      mindfulness: "Help me with mindful eating strategies.",
    };
    document.getElementById('chat-input').value = prompts[category] || '';
    sendMessage();
  }

  // ============================================================
  // PUBLIC API
  // ============================================================

  return {
    init,
    sendMessage,
    quickAction,
    getSessionCount: () => sessionCount,
  };
})();
