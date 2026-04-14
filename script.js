/* ============================================================
   TripSathi – Agentic AI Engine
   ============================================================ */

"use strict";

// ── Global State ──────────────────────────────────────────────
const TripSathi = {
  plan: null,
  chatHistory: [],
  agentState: {
    awaitingResponse: false,
    questionQueue: [],
    improvementsDone: [],
  }
};

// ── Utility Functions ─────────────────────────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function $(sel, ctx = document) { return ctx.querySelector(sel); }
function $$(sel, ctx = document) { return [...ctx.querySelectorAll(sel)]; }

function saveToSession(key, val) {
  try { sessionStorage.setItem(key, JSON.stringify(val)); } catch(e) {}
}

function loadFromSession(key) {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch(e) { return null; }
}

// ── Toast Notification ────────────────────────────────────────
function showToast(title, msg, icon = '✦', duration = 3500) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <div class="toast-msg"><strong>${title}</strong>${msg}</div>
  `;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ── Scroll Reveal ─────────────────────────────────────────────
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
  }, { threshold: 0.1, rootMargin: '0 0 -40px 0' });
  $$('.fade-up').forEach(el => observer.observe(el));
}

// ── Navigation ────────────────────────────────────────────────
function initNav() {
  const nav = $('.nav');
  if (!nav) return;

  // Scroll behaviour
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const s = window.scrollY;
    if (s > 80) nav.style.background = 'rgba(3,6,15,0.95)';
    else nav.style.background = 'rgba(3,6,15,0.7)';
    lastScroll = s;
  });

  // Mobile hamburger
  const hamburger = $('.hamburger');
  const navLinks  = $('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('nav-open');
    });
  }
}

// ── Style Chip Selection ───────────────────────────────────────
function initChips() {
  $$('.chip-group').forEach(group => {
    $$('.chip', group).forEach(chip => {
      chip.addEventListener('click', () => {
        const multi = group.dataset.multi === 'true';
        if (!multi) $$('.chip', group).forEach(c => c.classList.remove('active'));
        chip.classList.toggle('active');
      });
    });
  });
}

// ── Range Slider Visual ───────────────────────────────────────
function initRanges() {
  $$('.form-range').forEach(range => {
    function update() {
      const pct = ((range.value - range.min) / (range.max - range.min)) * 100;
      range.style.setProperty('--value', pct + '%');
      const display = range.nextElementSibling;
      if (display && display.classList.contains('range-value')) {
        display.textContent = Number(range.value).toLocaleString('en-IN', {
          style: 'currency', currency: 'INR', maximumFractionDigits: 0
        });
      }
    }
    range.addEventListener('input', update);
    update();
  });
}

// ── AI Data Generator ─────────────────────────────────────────
const AI_DATA = {
  destinations: {
    'Manali': {
      emoji: '🏔️',
      tagline: 'Valley of Gods',
      highlights: ['Rohtang Pass', 'Solang Valley', 'Old Manali', 'Hadimba Temple'],
      weather: { icon: '❄️', desc: 'Cool & Crisp', temp: '8–15°C' },
      hotels: {
        budget: ['The White Mountains Hostel', 'Snow Valley Camps'],
        luxury: ['Apple Country Resort', 'Span Resort & Spa'],
        adventure: ['River View Camps', 'WhiteMagic Adventure Resort']
      }
    },
    'Goa': {
      emoji: '🌴',
      tagline: 'Pearl of the Orient',
      highlights: ['Baga Beach', 'Dudhsagar Falls', 'Old Goa Church', 'Anjuna Flea Market'],
      weather: { icon: '☀️', desc: 'Warm & Sunny', temp: '25–32°C' },
      hotels: {
        budget: ['The Hummingbird Hostel', 'Zostel Goa'],
        luxury: ['Taj Exotica', 'W Goa'],
        adventure: ['Wild Camping Goa', 'Adventure Sports Camp']
      }
    },
    'Rajasthan': {
      emoji: '🏜️',
      tagline: 'Land of Kings',
      highlights: ['Amber Fort', 'Thar Desert Safari', 'City Palace Jaipur', 'Mehrangarh Fort'],
      weather: { icon: '🌅', desc: 'Dry & Golden', temp: '20–35°C' },
      hotels: {
        budget: ['Pink City Hostel', 'Desert Camp Jaisalmer'],
        luxury: ['Taj Lake Palace', 'Umaid Bhawan Palace'],
        adventure: ['Camel Safari Camp', 'Desert Storm Camps']
      }
    },
    'Kerala': {
      emoji: '🌿',
      tagline: "God's Own Country",
      highlights: ['Backwaters Cruise', 'Munnar Tea Gardens', 'Varkala Cliffs', 'Kathakali Show'],
      weather: { icon: '🌦️', desc: 'Tropical & Lush', temp: '22–30°C' },
      hotels: {
        budget: ['Zostel Kochi', 'Green Valley Homestay'],
        luxury: ['Kumarakom Lake Resort', 'Oberoi Cochin'],
        adventure: ['Tree House Resort Wayanad', 'Jungle Retreat']
      }
    },
    'Leh Ladakh': {
      emoji: '⛰️',
      tagline: 'Land of High Passes',
      highlights: ['Pangong Lake', 'Nubra Valley', 'Magnetic Hill', 'Hemis Monastery'],
      weather: { icon: '🌨️', desc: 'Cold & Thin Air', temp: '5–20°C' },
      hotels: {
        budget: ['Zostel Leh', 'The Grand Dragon Budget Wing'],
        luxury: ['The Grand Dragon Ladakh', 'Chamba Camp'],
        adventure: ['Base Camp Leh', 'Himalayan Wilderness Camp']
      }
    }
  },

  activities: {
    budget: ['Local Market Walk', 'Street Food Tour', 'Temple Visit', 'Scenic Hike', 'Public Museum', 'Sunset Point'],
    luxury: ['Spa Day', 'Private Guided Tour', 'Fine Dining Experience', 'Helicopter Sightseeing', 'Yacht Cruise'],
    adventure: ['Rock Climbing', 'White Water Rafting', 'Paragliding', 'Zip-lining', 'Trekking', 'Bungee Jumping'],
    cultural: ['Cooking Class', 'Art Workshop', 'Folk Dance Show', 'Heritage Walk', 'Photography Tour'],
  },

  agentQuestions: [
    q => `You selected ${q.style} travel style with a ₹${Number(q.budget).toLocaleString('en-IN')} budget. Should I optimize your accommodation to fit within budget while maximizing comfort?`,
    q => `I noticed ${q.destination} can get crowded at peak tourist spots. Would you like me to schedule visits during off-peak hours for a better experience?`,
    q => `Based on current weather forecasts for ${q.destination}, I'd recommend packing light layers. Want me to add a local gear rental stop on Day 1?`,
    q => `I can arrange a local language phrasebook and cultural etiquette guide for ${q.destination}. This typically improves traveler satisfaction by 40%. Add it?`,
    q => `Your itinerary has some travel-heavy days. Should I redistribute activities to reduce fatigue and add recovery time?`,
  ],

  agentSuggestions: [
    '🌦️ Rain is forecasted on Day 3. I\'ve proactively moved outdoor activities to Day 2 and added indoor alternatives.',
    '🏨 Found a 23% off deal at a highly-rated hotel near your Day 2 activities. Want me to lock it in?',
    '🚗 Ride-share prices spike on your arrival day. I\'ve scheduled an early morning departure to save ₹800.',
    '🍽️ A local food festival coincides with your trip! I\'ve added 2 hours on Day 2 evening for it.',
    '⚡ Flash deal: Private guided tour at 60% off for your main attraction. Only 3 slots left — should I book?',
  ]
};

// ── Plan Generator ────────────────────────────────────────────
function generateItinerary(formData) {
  const dest = AI_DATA.destinations[formData.destination] ||
               AI_DATA.destinations['Manali']; // fallback
  const days = parseInt(formData.days) || 4;
  const style = formData.style || 'budget';
  const budget = parseInt(formData.budget) || 15000;

  const hotelOptions = dest.hotels[style] || dest.hotels['budget'];
  const activities = [
    ...AI_DATA.activities[style],
    ...AI_DATA.activities.cultural,
    ...dest.highlights
  ];

  // Shuffle helper
  const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);
  const pick = (arr, n) => shuffle(arr).slice(0, n);

  const dayBudget = Math.round(budget / days);
  const hotelBudget = Math.round(dayBudget * 0.45);
  const foodBudget  = Math.round(dayBudget * 0.25);
  const actBudget   = Math.round(dayBudget * 0.20);
  const transBudget = Math.round(dayBudget * 0.10);

  const itinerary = Array.from({ length: days }, (_, i) => {
    const dayActivities = pick(activities, 3);
    const times = ['9:00 AM', '12:30 PM', '4:00 PM'];
    return {
      day: i + 1,
      title: i === 0 ? `Arrive & Explore ${formData.destination}` :
             i === days - 1 ? `Final Adventures & Departure` :
             `Day ${i + 1} – ${dest.highlights[i % dest.highlights.length]}`,
      hotel: hotelOptions[i % hotelOptions.length],
      weather: dest.weather,
      activities: dayActivities.map((act, j) => ({
        time: times[j],
        name: act,
        duration: `${Math.floor(Math.random() * 2) + 1}–${Math.floor(Math.random() * 2) + 3} hrs`,
        cost: Math.round((actBudget / 3) * (0.7 + Math.random() * 0.6))
      })),
      budget: {
        hotel: hotelBudget,
        food: foodBudget,
        activities: actBudget,
        transport: transBudget,
        total: dayBudget
      }
    };
  });

  return {
    destination: formData.destination,
    emoji: dest.emoji,
    tagline: dest.tagline,
    days,
    style,
    totalBudget: budget,
    itinerary,
    suggestions: pick(AI_DATA.agentSuggestions, 3),
    weather: dest.weather
  };
}

// ── Chat Engine ───────────────────────────────────────────────
const ChatEngine = {
  container: null,
  typingIndicator: null,
  questionIndex: 0,
  formData: null,
  answers: [],

  init(container, formData) {
    this.container = container;
    this.formData = formData;
    this.questionIndex = 0;
    this.answers = [];
    TripSathi.chatHistory = [];
  },

  async typeMessage(text, isAI = true) {
    const div = document.createElement('div');
    div.className = `chat-msg ${isAI ? 'ai' : 'user'}`;

    if (isAI) {
      div.innerHTML = `
        <div class="chat-avatar">
          <span>⟡</span>
        </div>
        <div class="chat-bubble">
          <div class="chat-sender">TripSathi AI <span class="badge badge-cyan">Agentic</span></div>
          <div class="chat-text"></div>
        </div>
      `;
      this.container.appendChild(div);
      this.container.scrollTop = this.container.scrollHeight;

      const textEl = div.querySelector('.chat-text');
      let i = 0;
      await sleep(200);
      return new Promise(resolve => {
        const interval = setInterval(() => {
          if (i < text.length) {
            textEl.textContent += text[i];
            i++;
            this.container.scrollTop = this.container.scrollHeight;
          } else {
            clearInterval(interval);
            resolve();
          }
        }, 18);
      });
    } else {
      div.innerHTML = `
        <div class="chat-bubble user-bubble">
          <div class="chat-text">${text}</div>
        </div>
      `;
      this.container.appendChild(div);
      this.container.scrollTop = this.container.scrollHeight;
    }
  },

  showTyping() {
    const div = document.createElement('div');
    div.className = 'chat-msg ai typing-msg';
    div.innerHTML = `
      <div class="chat-avatar"><span>⟡</span></div>
      <div class="chat-bubble">
        <div class="typing-indicator">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;
    this.container.appendChild(div);
    this.container.scrollTop = this.container.scrollHeight;
    return div;
  },

  async think(ms = 1400) {
    const t = this.showTyping();
    await sleep(ms);
    t.remove();
  },

  async startConversation() {
    const fd = this.formData;
    await this.think(800);
    await this.typeMessage(`Hello! I'm your TripSathi AI companion. I've analyzed your request for a ${fd.days}-day trip to ${fd.destination} with a ₹${Number(fd.budget).toLocaleString('en-IN')} budget. Let me ask a few quick questions to personalize your experience perfectly! ✨`);

    await sleep(600);
    await this.think(1200);
    await this.typeMessage(AI_DATA.agentQuestions[0](fd));

    this.showOptions(['Yes, optimize it!', 'Keep it as is', 'Show me both options']);
  },

  async handleUserReply(reply) {
    await this.typeMessage(reply, false);
    this.answers.push(reply);
    this.questionIndex++;
    this.hideOptions();

    await this.think(1600);

    if (this.questionIndex < 3) {
      const qFn = AI_DATA.agentQuestions[this.questionIndex];
      await this.typeMessage(qFn(this.formData));
      const opts = this.questionIndex === 1
        ? ['Yes, smart scheduling!', 'Keep original order', 'Only for major sites']
        : ['Yes, add gear rental', 'I have my own gear', 'Skip this'];
      this.showOptions(opts);
    } else {
      await this.typeMessage(`Perfect! I've noted all your preferences. Now I'm generating your personalized ${this.formData.days}-day itinerary with real-time optimizations...`);
      await sleep(400);
      this.showGenerating();
    }
  },

  showOptions(options) {
    const existing = this.container.parentElement.querySelector('.chat-options');
    if (existing) existing.remove();

    const div = document.createElement('div');
    div.className = 'chat-options';
    div.innerHTML = options.map(opt =>
      `<button class="btn btn-ghost btn-sm chat-opt-btn" onclick="ChatEngine.handleUserReply('${opt}')">${opt}</button>`
    ).join('');
    this.container.parentElement.appendChild(div);
    this.container.scrollTop = this.container.scrollHeight;
  },

  hideOptions() {
    const opts = this.container.parentElement.querySelector('.chat-options');
    if (opts) opts.style.opacity = '0.4';
  },

  showGenerating() {
    const div = document.createElement('div');
    div.className = 'chat-generating';
    div.innerHTML = `
      <div class="generating-inner">
        <div class="gen-icon">⟡</div>
        <div>
          <div class="gen-title">Generating Your AI Plan</div>
          <div class="loading-bar" style="width:100%; margin-top:8px;"></div>
          <div class="gen-steps"></div>
        </div>
      </div>
    `;
    this.container.parentElement.appendChild(div);

    const steps = [
      '🌍 Analyzing destination data...',
      '🏨 Finding optimal accommodations...',
      '🗓️ Building day-wise itinerary...',
      '💰 Optimizing budget allocation...',
      '🤖 Applying AI improvements...',
      '✅ Plan ready!'
    ];

    const stepsEl = div.querySelector('.gen-steps');
    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        stepsEl.textContent = steps[i];
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => this.finishAndRedirect(), 800);
      }
    }, 600);
  },

  finishAndRedirect() {
    const plan = generateItinerary(this.formData);
    TripSathi.plan = plan;
    saveToSession('tripsathi_plan', plan);
    saveToSession('tripsathi_form', this.formData);
    setTimeout(() => {
      window.location.href = 'result.html';
    }, 500);
  }
};

// ── Planning Form ─────────────────────────────────────────────
function initPlanForm() {
  const form = document.getElementById('plan-form');
  if (!form) return;

  initChips();
  initRanges();

  // Destination autocomplete visual
  const destInput = document.getElementById('destination');
  const suggestions = Object.keys(AI_DATA.destinations);

  if (destInput) {
    const datalist = document.createElement('datalist');
    datalist.id = 'dest-list';
    suggestions.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s;
      datalist.appendChild(opt);
    });
    destInput.setAttribute('list', 'dest-list');
    document.body.appendChild(datalist);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const style = $$('.chip.active').map(c => c.dataset.value)[0] || 'budget';
    const formData = {
      destination: document.getElementById('destination').value || 'Manali',
      days: document.getElementById('days').value || '4',
      budget: document.getElementById('budget').value || '15000',
      style,
      travelers: document.getElementById('travelers').value || '2',
      interests: $$('.interest-chip.active').map(c => c.dataset.value)
    };

    saveToSession('tripsathi_form', formData);
    window.location.href = `plan.html?dest=${encodeURIComponent(formData.destination)}&days=${formData.days}&budget=${formData.budget}&style=${formData.style}`;
  });
}

// ── Plan Page (Chat) ───────────────────────────────────────────
function initPlanPage() {
  const chatContainer = document.getElementById('chat-container');
  if (!chatContainer) return;

  // Parse URL params or session
  const params = new URLSearchParams(window.location.search);
  const formData = loadFromSession('tripsathi_form') || {
    destination: params.get('dest') || 'Manali',
    days: params.get('days') || '4',
    budget: params.get('budget') || '15000',
    style: params.get('style') || 'budget'
  };

  // Update display
  const destDisplay = document.getElementById('trip-dest');
  const daysDisplay = document.getElementById('trip-days');
  const budDisplay  = document.getElementById('trip-budget');

  if (destDisplay) destDisplay.textContent = formData.destination;
  if (daysDisplay) daysDisplay.textContent = `${formData.days} Days`;
  if (budDisplay)  budDisplay.textContent   = `₹${Number(formData.budget).toLocaleString('en-IN')}`;

  ChatEngine.init(chatContainer, formData);
  ChatEngine.startConversation();
}

// ── Result Page ───────────────────────────────────────────────
function initResultPage() {
  const container = document.getElementById('result-container');
  if (!container) return;

  const plan = loadFromSession('tripsathi_plan') || generateItinerary({
    destination: 'Manali',
    days: 4,
    budget: 20000,
    style: 'adventure'
  });

  TripSathi.plan = plan;
  renderResult(plan);
}

function renderResult(plan) {
  // Header info
  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('res-dest', plan.destination);
  setEl('res-days', `${plan.days} Days`);
  setEl('res-style', plan.style.charAt(0).toUpperCase() + plan.style.slice(1));
  setEl('res-budget', `₹${Number(plan.totalBudget).toLocaleString('en-IN')}`);
  setEl('res-emoji', plan.emoji);

  // Itinerary cards
  const itinEl = document.getElementById('itinerary-grid');
  if (itinEl) {
    itinEl.innerHTML = plan.itinerary.map((day, idx) => `
      <div class="card day-card fade-up" style="animation-delay:${idx * 0.1}s">
        <div class="day-card-header">
          <div class="day-num">Day ${day.day}</div>
          <div class="day-weather">
            <span>${day.weather.icon}</span>
            <span>${day.weather.temp}</span>
          </div>
        </div>
        <h3 class="day-title">${day.title}</h3>
        <div class="day-hotel">
          <span>🏨</span>
          <span>${day.hotel}</span>
        </div>
        <div class="day-activities">
          ${day.activities.map(act => `
            <div class="activity-item">
              <div class="act-time">${act.time}</div>
              <div class="act-info">
                <div class="act-name">${act.name}</div>
                <div class="act-meta">${act.duration} · ₹${act.cost.toLocaleString('en-IN')}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="day-budget-bar">
          <span>Day Budget</span>
          <span class="gradient-text">₹${day.budget.total.toLocaleString('en-IN')}</span>
        </div>
      </div>
    `).join('');
  }

  // Budget breakdown
  const budgetEl = document.getElementById('budget-breakdown');
  if (budgetEl) {
    const totals = plan.itinerary.reduce((acc, day) => {
      acc.hotel     += day.budget.hotel;
      acc.food      += day.budget.food;
      acc.activities+= day.budget.activities;
      acc.transport += day.budget.transport;
      return acc;
    }, { hotel: 0, food: 0, activities: 0, transport: 0 });

    const items = [
      { label: 'Accommodation', icon: '🏨', amount: totals.hotel,      color: 'var(--accent-cyan)',   pct: Math.round(totals.hotel / plan.totalBudget * 100) },
      { label: 'Food & Dining', icon: '🍽️', amount: totals.food,       color: 'var(--accent-green)',  pct: Math.round(totals.food / plan.totalBudget * 100) },
      { label: 'Activities',    icon: '🎯', amount: totals.activities,  color: 'var(--accent-violet)', pct: Math.round(totals.activities / plan.totalBudget * 100) },
      { label: 'Transport',     icon: '🚗', amount: totals.transport,   color: 'var(--accent-warm)',   pct: Math.round(totals.transport / plan.totalBudget * 100) },
    ];

    budgetEl.innerHTML = items.map(item => `
      <div class="budget-item">
        <div class="budget-item-head">
          <div class="budget-icon">${item.icon}</div>
          <div>
            <div class="budget-label">${item.label}</div>
            <div class="budget-pct">${item.pct}% of total</div>
          </div>
          <div class="budget-amount">₹${item.amount.toLocaleString('en-IN')}</div>
        </div>
        <div class="budget-bar-track">
          <div class="budget-bar-fill" style="width:${item.pct}%; background:${item.color};"></div>
        </div>
      </div>
    `).join('');
  }

  // AI Suggestions
  const suggestEl = document.getElementById('ai-suggestions');
  if (suggestEl) {
    suggestEl.innerHTML = plan.suggestions.map((s, i) => `
      <div class="suggestion-card fade-up" style="animation-delay:${i * 0.15}s">
        <div class="suggestion-icon">⟡</div>
        <div class="suggestion-body">
          <div class="suggestion-text">${s}</div>
          <div class="suggestion-actions">
            <button class="btn btn-primary btn-sm" onclick="acceptSuggestion(this, ${i})">Accept</button>
            <button class="btn btn-ghost btn-sm" onclick="dismissSuggestion(this)">Dismiss</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Trigger scroll reveal
  setTimeout(() => initScrollReveal(), 100);
}

function acceptSuggestion(btn, idx) {
  const card = btn.closest('.suggestion-card');
  card.classList.add('accepted');
  card.innerHTML = `<div class="suggestion-accepted">✅ Applied! Your itinerary has been updated.</div>`;
  showToast('AI Update Applied', 'Your itinerary has been optimized.', '✦');
}

function dismissSuggestion(btn) {
  const card = btn.closest('.suggestion-card');
  card.style.opacity = '0.3';
  card.style.transform = 'scale(0.97)';
  setTimeout(() => card.remove(), 400);
}

// ── Edit Mode ─────────────────────────────────────────────────
function toggleEditMode() {
  const grid = document.getElementById('itinerary-grid');
  const btn  = document.getElementById('edit-btn');
  if (!grid || !btn) return;

  const isEdit = grid.classList.toggle('edit-mode');
  btn.textContent = isEdit ? '💾 Save Changes' : '✏️ Edit Plan';

  if (isEdit) {
    $$('.day-title', grid).forEach(el => {
      el.setAttribute('contenteditable', 'true');
      el.style.outline = '1px dashed var(--accent-cyan)';
      el.style.borderRadius = '4px';
      el.style.padding = '2px 6px';
    });
    showToast('Edit Mode', 'Click on any text to modify your plan.', '✏️');
  } else {
    $$('.day-title', grid).forEach(el => {
      el.removeAttribute('contenteditable');
      el.style.outline = '';
      el.style.padding = '';
    });
    showToast('Changes Saved', 'Your plan has been updated!', '✅');
  }
}

// ── Homepage Animations ────────────────────────────────────────
function initHomepage() {
  // Animated counter for stats
  $$('.stat-number').forEach(el => {
    const target = parseInt(el.dataset.target || el.textContent);
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      el.textContent = Math.floor(current).toLocaleString() + suffix;
      if (current >= target) clearInterval(timer);
    }, 16);
  });

  // Floating particles
  initParticles();

  // Typewriter effect in hero
  const typeEl = document.getElementById('hero-typewriter');
  if (typeEl) {
    const phrases = [
      'Plans your trips autonomously.',
      'Adapts to real-time changes.',
      'Optimizes every decision.',
      'Learns your travel style.',
    ];
    let pi = 0, ci = 0, deleting = false;
    setInterval(() => {
      const phrase = phrases[pi];
      if (!deleting) {
        typeEl.textContent = phrase.slice(0, ci++);
        if (ci > phrase.length) { deleting = true; setTimeout(() => {}, 1500); }
      } else {
        typeEl.textContent = phrase.slice(0, ci--);
        if (ci < 0) { deleting = false; pi = (pi + 1) % phrases.length; }
      }
    }, 70);
  }
}

// ── Particle System ───────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticles() {
    particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
      color: Math.random() > 0.5 ? '0, 212, 255' : '0, 255, 179'
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
      ctx.fill();
    });

    // Draw connections
    particles.forEach((a, i) => {
      particles.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0, 212, 255, ${0.08 * (1 - d / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });

    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); createParticles(); });
}

// ── Page Router ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollReveal();

  const page = document.body.dataset.page;
  if (page === 'home')   initHomepage();
  if (page === 'form')   initPlanForm();
  if (page === 'plan')   initPlanPage();
  if (page === 'result') initResultPage();

  // Generic chip init
  initChips();
  initRanges();
});
