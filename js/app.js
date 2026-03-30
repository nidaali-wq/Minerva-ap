/**
 * app.js — Minerva Application Hub
 * Enhanced with Countdown, Checklist, and AI Feedback.
 */

// ============================================================
// State & Configuration
// ============================================================

const state = {
    selectedArea: null,
    selectedTime: null,
    deadline: localStorage.getItem('minerva_deadline') || null,
    checklist: JSON.parse(localStorage.getItem('minerva_checklist')) || {},
    
    // AI Configuration
    // NOTE: In a real app, API keys should never be hardcoded on the frontend.
    // This is for demonstration in a local single-file context.
    AI_CONFIG: {
        API_KEY: '', // User will need to provide this
        MODEL: 'claude-3-5-sonnet-20240620' 
    },

    recommendations: {
        'accomplishments': {
            'under2': {
                title: "Emergency Polish",
                advice: "With less than 2 weeks left, you cannot start new projects. Focus entirely on how you DESCRIBE what you already have. You must be able to quantify exactly how much time you spent.",
                steps: ["Quantify results in hours (e.g., 'dedicated 150 hours total')", "Gather all evidence links today", "Ensure you can prove those hours with a log or supervisor letter"]
            },
            '2to6': {
                title: "Evidence & Narrative Deep-Dive",
                advice: "You have time to refine your story. Look for the 'Growth' angle in your accomplishments and be ready to back it up with a clear timeline.",
                steps: ["Draft your justifications and quantify your weekly hours", "Reach out for missing certificates or letters that prove your time", "Have a peer check if your impact and hours are believable"]
            },
            'over6': {
                title: "Strategic Selection",
                advice: "You have the luxury of choice. Evaluate your portfolio for diversity and high impact, and ensure you are tracking your hours accurately.",
                steps: ["Compare 8-10 options and pick your best 6", "Start a detailed log to prove those hours moving forward", "Gather letters from mentors that can vouch for your 6+ week commitment"]
            }
        },
        'challenges': {
            'under2': {
                title: "Rapid Reflexes",
                advice: "Focus on clarity and environment. You need to be ready to think fast without distractions.",
                steps: ["Test your Wi-Fi and find your private space now", "Practice 2-minute 'Why Minerva?' pitches", "Read the prompts and brainstorm 3 'unexpected' angles"]
            },
            '2to6': {
                title: "Intellectual Sharpening",
                advice: "Start practicing your reasoning. Minerva wants to see HOW you think, not just what you know.",
                steps: ["Write practice essays with interdisciplinary links", "Record yourself answering logic puzzles", "Read 3 diverse articles and summarize their arguments"]
            },
            'over6': {
                title: "Broad Horizon Prep",
                advice: "You have time to become a more versatile thinker. Engage with the world deeply.",
                steps: ["Take an online course in a completely new field", "Start a daily writing habit (250 words)", "Volunteer for a role that requires public speaking"]
            }
        },
        'documentation': {
            'under2': {
                title: "Documentation Sprint",
                advice: "This is a red alert zone. Any delay in paperwork can end your application.",
                steps: ["Call your counselor/school TODAY for transcripts", "Check your ID expiration date immediately", "Scan all physical documents to high-quality PDFs"]
            },
            '2to6': {
                title: "Accuracy Check",
                advice: "Use this time to ensure everything is perfect. Small errors can signal low attention to detail.",
                steps: ["Create a checklist of all required documents", "Confirm naming conventions for file uploads", "Draft your counselor's request email with clear instructions"]
            },
            'over6': {
                title: "Long-term Logistics",
                advice: "You are in a great position. Use this time to build a relationship with your school office.",
                steps: ["Verify how your school handles international transcripts", "Translate any non-English documents early", "Set up a secure folder for all application files"]
            }
        }
    }
};

// ============================================================
// Initialization
// ============================================================

function init() {
    // 1. Expandable Cards
    const headers = document.querySelectorAll('.card-header');
    headers.forEach(header => {
        header.addEventListener('click', () => {
            header.parentElement.classList.toggle('open');
        });
    });

    // 2. Countdown Timer
    initCountdown();

    // 3. Application Checklist
    initChecklist();

    // 4. AI Feedback Tool
    const feedbackBtn = document.getElementById('get-feedback');
    if (feedbackBtn) {
        feedbackBtn.addEventListener('click', provideAIFeedback);
    }

    // 5. Smart Focus Tool
    setupFocusTool();

    console.log('[App] Minerva Application Hub initialized');
}

// ============================================================
// FEATURE 1: Countdown Timer
// ============================================================

function initCountdown() {
    const input = document.getElementById('deadline-input');
    const display = document.getElementById('countdown-display');
    const setup = document.getElementById('countdown-setup');
    const changeBtn = document.getElementById('change-deadline');
    const timerValues = document.getElementById('timer-values');
    const banner = document.getElementById('deadline-timer');

    if (state.deadline) {
        showTimer();
    }

    input.addEventListener('change', (e) => {
        state.deadline = e.target.value;
        localStorage.setItem('minerva_deadline', state.deadline);
        showTimer();
    });

    changeBtn.addEventListener('click', () => {
        state.deadline = null;
        localStorage.removeItem('minerva_deadline');
        display.style.display = 'none';
        setup.style.display = 'block';
        banner.className = 'countdown-banner';
    });

    function showTimer() {
        setup.style.display = 'none';
        display.style.display = 'block';
        updateTimer();
        setInterval(updateTimer, 1000);
    }

    function updateTimer() {
        if (!state.deadline) return;

        const now = new Date().getTime();
        const target = new Date(state.deadline + "T23:59:59").getTime();
        const distance = target - now;

        if (distance < 0) {
            timerValues.textContent = "Deadline Passed";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        timerValues.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;

        // Color coding
        banner.className = 'countdown-banner';
        if (days < 14) {
            banner.classList.add('urgent-red');
        } else if (days < 30) {
            banner.classList.add('warn-amber');
        } else {
            banner.classList.add('safe-green');
        }
    }
}

// ============================================================
// FEATURE 2: Application Checklist
// ============================================================

function initChecklist() {
    const checkboxes = document.querySelectorAll('#checklist input[type="checkbox"]');
    const progressText = document.getElementById('progress-text');
    const progressBar = document.getElementById('progress-bar');

    // Load state
    checkboxes.forEach(cb => {
        const id = cb.dataset.id;
        if (state.checklist[id]) {
            cb.checked = true;
            cb.parentElement.classList.add('done');
        }

        cb.addEventListener('change', (e) => {
            const id = e.target.dataset.id;
            state.checklist[id] = e.target.checked;
            localStorage.setItem('minerva_checklist', JSON.stringify(state.checklist));
            
            if (e.target.checked) {
                e.target.parentElement.classList.add('done');
            } else {
                e.target.parentElement.classList.remove('done');
            }
            updateProgress();
        });
    });

    function updateProgress() {
        const total = checkboxes.length;
        const completed = Array.from(checkboxes).filter(cb => cb.checked).length;
        const percent = (completed / total) * 100;

        progressText.textContent = `${completed} of ${total} complete`;
        progressBar.style.width = `${percent}%`;
    }

    updateProgress();
}

// ============================================================
// FEATURE 3: AI-Powered Feedback (Anthropic Claude)
// ============================================================

async function provideAIFeedback() {
    const draft = document.getElementById('accomplishment-draft').value.trim();
    const output = document.getElementById('feedback-output');
    const spinner = document.getElementById('ai-spinner');
    const btn = document.getElementById('get-feedback');

    if (!draft) return;

    // 1. Show Loading State
    output.style.display = 'none';
    spinner.style.display = 'block';
    btn.disabled = true;

    try {
        // NOTE: In a single-page HTML app, direct API calls to Anthropic 
        // will likely trigger CORS errors unless handled via a proxy.
        // For this student project, we implement the logic but include a fallback.
        
        if (!state.AI_CONFIG.API_KEY) {
            throw new Error("API Key Missing. Please set your Anthropic API key in js/app.js to use the AI tool.");
        }

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': state.AI_CONFIG.API_KEY,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true' // Required for browser-side calls
            },
            body: JSON.stringify({
                model: state.AI_CONFIG.MODEL,
                max_tokens: 1000,
                system: "You are an expert Minerva University admissions coach. When a student shares a draft accomplishment, give them specific, actionable feedback in 4-5 bullet points. Focus on: impact quantification, clarity of their personal role, evidence they could gather, strength of action verbs, and how well it demonstrates leadership or initiative. Be encouraging but honest. Format your response as bullet points starting with •",
                messages: [{ role: 'user', content: draft }]
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || "AI Error");
        }

        const data = await response.json();
        const feedbackText = data.content[0].text;

        // Render AI Response
        output.innerHTML = `<h4>AI Strategic Feedback:</h4><div class='ai-content'>${feedbackText.replace(/\n/g, '<br>')}</div>`;
        output.style.display = 'block';

    } catch (error) {
        console.error("AI Error:", error);
        output.innerHTML = `<p style='color: #a31a1a;'><strong>Wait!</strong> ${error.message}</p>
                            <p style='font-size: 0.85rem; margin-top: 0.5rem;'>For security, Minerva Application Hub requires a valid Anthropic API Key for this feature. 
                            If you're just testing, check out the manual tip guides above!</p>`;
        output.style.display = 'block';
    } finally {
        spinner.style.display = 'none';
        btn.disabled = false;
    }
}

// ============================================================
// Feature: Smart Focus Tool
// ============================================================

function setupFocusTool() {
    const areaOpts = document.querySelectorAll('#tool-step-1 .tool-opt');
    const timeOpts = document.querySelectorAll('#tool-step-2 .tool-opt');
    const resetBtn = document.getElementById('reset-tool');

    areaOpts.forEach(opt => {
        opt.addEventListener('click', () => {
            state.selectedArea = opt.dataset.area;
            areaOpts.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            
            document.getElementById('tool-step-1').style.display = 'none';
            document.getElementById('tool-step-2').style.display = 'block';
        });
    });

    timeOpts.forEach(opt => {
        opt.addEventListener('click', () => {
            state.selectedTime = opt.dataset.time;
            timeOpts.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            
            displayFocusResult();
        });
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            state.selectedArea = null;
            state.selectedTime = null;
            document.getElementById('tool-step-1').style.display = 'block';
            document.getElementById('tool-step-2').style.display = 'none';
            document.getElementById('tool-result').style.display = 'none';
            document.querySelectorAll('.tool-opt').forEach(o => o.classList.remove('selected'));
        });
    }
}

function displayFocusResult() {
    let logicCategory = 'challenges';
    if (state.selectedArea === 'accomplishments') logicCategory = 'accomplishments';
    if (state.selectedArea === 'documentation') logicCategory = 'documentation';
    
    const rec = state.recommendations[logicCategory][state.selectedTime];
    
    const resultArea = document.getElementById('tool-result');
    const titleEl = document.getElementById('result-title');
    const adviceEl = document.getElementById('result-advice');
    const stepsEl = document.getElementById('result-steps');

    titleEl.textContent = rec.title;
    adviceEl.textContent = rec.advice;
    stepsEl.innerHTML = rec.steps.map(s => `<li>${s}</li>`).join('');

    document.getElementById('tool-step-2').style.display = 'none';
    resultArea.style.display = 'block';
    
    resultArea.scrollIntoView({ behavior: 'smooth' });
}

// ============================================================
// Boot
// ============================================================

document.addEventListener('DOMContentLoaded', init);
