// Backend for the "Ask RB" profile assistant.
// Set GEMINI_API_KEY as a secret (NOT in this file or in index.html).
// Cloudflare Worker example: wrangler secret put GEMINI_API_KEY
const PROFILE_TEXT = `Name: Rahul Bomnalli. Location: Bengaluru, Karnataka, India. Email: rahulbomnalli@gmail.com.
Current role: SW QA Engineer 1 at Nokia, Bengaluru (2026 - present, full-time). Works on automated testing for optical transport and Ethernet services at Nokia (Network Infrastructure); focus on test automation, API/integration testing, log analysis and quality for cloud-native telecom software.
Previous role at Nokia (a separate, earlier role): Student Intern, Nokia, Bengaluru, Sep 2025 - Jul 2026 (11 months, on-site). Engineered end-to-end Python and Robot Framework automation test suites for cloud-native telecom network functions; built functional, integration and performance suites in Docker and Kubernetes containerized test beds; root-caused multi-service failures through log analysis and CI triage.
Earlier experience: AI-ML Development Intern at Next24tech Technology & Services, Aug 2024 - Sep 2024, working on AI/ML systems for road lane detection and plant leaf disease detection.
Earlier experience: Coding & Programming Intern with Samsung Innovation Campus, Jun 2023 - Dec 2023, selected among 35 students; data structures, algorithms and Python data analysis; MAANG stock analysis project.
Education: B.E. Electronics & Communication Engineering, B.N.M. Institute of Technology (BNMIT), Bengaluru, VTU, 2022 - 2026, CGPA 7.68.
Skills: Python, Robot Framework, REST APIs, SQL, Docker, Kubernetes, OpenShift, Linux, Git, Jenkins, CI/CD, YAML, log analysis, CI triage, root cause analysis, cloud-native telecom, optical transport, Ethernet services, DWDM/OTN.
Courses: Red Hat System Administration I (RH124), Cisco Network Addressing & Basic Troubleshooting, AWS Cloud Practitioner Essentials, Microsoft & LinkedIn Career Essentials in Cybersecurity.
Open to entry-level roles in Python development, backend engineering, QA/SDET and AI-ML.
GitHub projects: MAANG-Stocks-Analysis, Conversational-Image-Recognition-Chatbot (YOLOv5, GPT-2, Gradio), Road-Lane-Line-Detection-System- (OpenCV), Plant-Leaf-Disease-Detection-System-Using-AI-Algorithms, Flask-CMS-Website.
Links: https://rahulbomnalli.is-a.dev/ , https://github.com/rahulbomnalli , https://www.linkedin.com/in/rahulbomnalli/`;

const MODEL = 'gemini-3.5-flash-lite';

const CORS = {
  'Access-Control-Allow-Origin': 'https://rahulbomnalli.is-a.dev',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json; charset=utf-8'
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'POST') return new Response(JSON.stringify({ error: 'POST only' }), { status: 405, headers: CORS });
    const key = env.GEMINI_API_KEY;
    if (!key) return new Response(JSON.stringify({ error: 'Not configured' }), { status: 503, headers: CORS });
    let body;
    try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'Bad JSON' }), { status: 400, headers: CORS }); }
    const q = String(body.q || '').slice(0, 300);
    if (!q) return new Response(JSON.stringify({ error: 'Empty question' }), { status: 400, headers: CORS });
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        system_instruction: { parts: [{ text:
          'You are the profile assistant for Rahul Bomnalli. Answer ONLY from the verified facts below. Never invent roles, dates, projects, numbers or links. If the answer is not in the facts, say so briefly. Max 2 short sentences, plain direct tone, no markdown, no AI cliches.\n\n' + PROFILE_TEXT
        }] },
        contents: [{ role: 'user', parts: [{ text: q }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 180 }
      })
    });
    if (!res.ok) return new Response(JSON.stringify({ error: 'Upstream error' }), { status: 502, headers: CORS });
    const j = await res.json();
    const answer = j.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    return new Response(JSON.stringify({ answer }), { status: 200, headers: CORS });
  }
};
