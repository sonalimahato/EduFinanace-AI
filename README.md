# EduFinance AI 🎓💰
 
> AI-powered scholarship and loan guidance for students from low-income families.
 
**🌐 Live demo:** [Edufinance-AI.vercel.app](https://edu-finanace-ai.vercel.app)
**⚙️ API docs:** [BACKEND.onrender.com/docs](https://edufinanace-ai.onrender.com/docs)
 
> The backend runs on a free tier, so the first request can take 30 to 60 seconds.
 
![Dashboard](<img width="1600" height="904" alt="WhatsApp Image 2026-12-10 at 11 34 17 PM" src="https://github.com/user-attachments/assets/ac4de661-480a-451a-b721-d8a67924c839" />
)
 
## 📌 Problem
 
Many students from lower-income families struggle to pay school and college fees. This leads to dropouts, fewer opportunities and a continuing cycle of poverty. Funding schemes exist, but they are scattered across portals and hard to understand.
 
## 💡 Solution
 
EduFinance AI collects scholarships and education loans in one place, matches them to each student's profile, and explains in plain language why each one fits and what to do next.
 
## ✨ Features
 
- 🎯 **Smart matching:** filters by state, category, income, marks and field, with a 0-100 match score
- ⚠️ **"Almost eligible" hints:** shows what is missing to qualify
- 🤖 **AI explanations and advisor chat:** powered by Gemini, aware of the student's profile
- 📋 **Application tracker:** drag-and-drop Kanban board with a document checklist and deadline alerts
- 🏦 **Loan planner:** EMI calculator and loan vs scholarship comparison
- ✍️ **Essay helper** and ✅ **eligibility checker**
- 🌐 **Hindi and English** support
- 🛠 **Admin panel** to manage scholarships
 
## 🛠 Tech Stack
 
| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, JWT auth |
| Database | SQLite (local), PostgreSQL on Neon (production) |
| AI | Google Gemini API |
| Hosting | Vercel (frontend), Render (backend) |
 
## 🚀 Run Locally
 
**Prerequisites:** Python 3.11+, Node.js 18+, and a free [Gemini API key](https://aistudio.google.com/apikey).
 
```powershell
git clone https://github.com/YOUR-USERNAME/EduFinanace-AI.git
cd EduFinanace-AI
```
 
**Backend**
```powershell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env     # add your GEMINI_API_KEY and SECRET_KEY
uvicorn main:app --port 8000
```
 
**Frontend** (new terminal)
```powershell
cd frontend
npm install
copy .env.example .env     # VITE_API_URL=http://127.0.0.1:8000
npm run dev
```
