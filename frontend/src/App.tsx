
import { useState } from 'react'
import './App.css'

function App() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState('')
  const [error, setError] = useState('')
  const [telugu, setTelugu] = useState(false)

  const analyzeResume = async () => {
    if (!file) {
      setError('Please upload your resume first.')
      return
    }

    setLoading(true)
    setError('')
    setAnalysis('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(
        'https://resumeiq-backend-l9gj.onrender.com/analyze-resume/',
        {
          method: 'POST',
          body: formData,
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Resume analysis failed.')
      }

      setAnalysis(data.analysis || 'No analysis returned.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  const scoreMatch = analysis.match(/(\d{1,3})\s*\/\s*100/)
  const resumeScore = scoreMatch
    ? Math.min(100, Number(scoreMatch[1]))
    : null
    const atsMatch = analysis.match(/ATS Score[\s\S]{0,120}?(\d{1,3})\s*(?:\/\s*100|out of 100)/i)
const AtSScore = atsMatch ? Math.min(100, Number(atsMatch[1])) : null

  return (
    <div className="app">

      <header className="navbar">
        <div className="logo">✦ ResumeIQ</div>

        <nav>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#analyzer">Analyzer</a>
        </nav>

        <button
          className="language-btn"
          onClick={() => setTelugu(!telugu)}
        >
          {telugu ? 'English' : 'తెలుగు'}
        </button>
      </header>

      <main>

        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-tag">
              AI POWERED RESUME ANALYZER
            </span>

            <h1>
              Build a Resume That
              <span> Gets You Hired.</span>
            </h1>

            <p>
              {telugu
                ? 'మీ రెజ్యూమ్‌ను AI సహాయంతో విశ్లేషించండి. మీ బలాలు, లోపాలు తెలుసుకోండి.'
                : 'Analyze your resume with AI. Discover your strengths, improve weaknesses and move closer to your dream job.'}
            </p>

            <a className="primary-btn" href="#analyzer">
              Analyze My Resume →
            </a>
          </div>

          <div className="hero-visual">
            <div className="hero-icon">✦</div>
            <h2>Smart Resume Analysis</h2>
            <p>AI insights for your career growth</p>

            <div className="hero-stats">
              <div>
                <strong>AI</strong>
                <small>Powered</small>
              </div>
              <div>
                <strong>24/7</strong>
                <small>Available</small>
              </div>
              <div>
                <strong>2</strong>
                <small>Languages</small>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span>WHY RESUMEIQ?</span>
            <h2>Your Career, Made Smarter</h2>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <div>🎯</div>
              <h3>Resume Insights</h3>
              <p>
                Understand your resume strengths and areas to improve.
              </p>
            </article>

            <article className="feature-card">
              <div>🤖</div>
              <h3>AI Analysis</h3>
              <p>
                Get AI-powered feedback on your resume content.
              </p>
            </article>

            <article className="feature-card">
              <div>🌐</div>
              <h3>English & Telugu</h3>
              <p>
                Understand your resume feedback in your preferred language.
              </p>
            </article>
          </div>
        </section>

        <section className="analyzer-section" id="analyzer">
          <div className="section-heading">
            <span>YOUR CAREER STARTS HERE</span>
            <h2>Resume Analyzer</h2>
            <p>
              Upload your resume and get your AI-powered analysis.
            </p>
          </div>

          <div className="upload-card">
            <div className="upload-icon">📄</div>

            <h3>Upload Your Resume</h3>
            <p>Choose your PDF or DOCX resume file.</p>

            <label className="file-label">
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => {
                  setFile(e.target.files?.[0] || null)
                  setError('')
                }}
              />

              {file ? `✓ ${file.name}` : 'Choose Resume File'}
            </label>

            <button
              className="analyze-btn"
              onClick={analyzeResume}
              disabled={loading}
            >
              {loading ? 'Analyzing...' : '✦ Analyze My Resume'}
            </button>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {loading && (
              <p className="loading-message">
                AI is analyzing your resume. Please wait...
              </p>
            )}
          </div>

          {analysis && (
            <div className="full-dashboard">

              <aside className="dashboard-sidebar">
                <div className="sidebar-logo">✦ ResumeIQ</div>

                <p className="sidebar-label">WORKSPACE</p>

                <a href="#analyzer" className="sidebar-active">
                  ▦ Dashboard
                </a>

                <a href="#score-details">◎ Resume Score</a>
                <a href="#feedback">☷ AI Feedback</a>

                <div className="sidebar-bottom">
                  AI Career Assistant
                </div>
              </aside>

              <div className="dashboard-main">

                <div className="dashboard-top">
                  <div>
                    <span className="dashboard-eyebrow">
                      RESUME ANALYTICS
                    </span>

                    <h2>Analysis Dashboard</h2>
                    <p>Your resume analysis is ready.</p>
                  </div>

                  <span className="status-pill">
                    ✓ Analysis Complete
                  </span>
                </div>

                <div className="welcome-panel">
                  <div>
                    <span>YOUR CAREER JOURNEY</span>
                    <h2>Let's make your resume stand out!</h2>
                    <p>
                      Review your AI feedback and improve your resume.
                    </p>
                  </div>

                  <div className="welcome-star">✦</div>
                </div>

                <div className="score-grid" id="score-details">

                  <div className="score-panel purple-panel">
                    <span className="panel-label">ATS SCORE</span>

                    <div className="score-circle unavailable-circle">
                      <span>{AtSScore !== null ? AtSScore : '--'}</span>
                    </div>

                    <h3>ATS score unavailable</h3>

                    <p>
                      Dedicated ATS scoring is not yet provided by the backend.
                    </p>
                  </div>

                  <div className="score-panel green-panel">
                    <span className="panel-label">RESUME SCORE</span>

                    <div
                      className="score-circle"
                      style={{
                        background: resumeScore === null
                          ? 'conic-gradient(#536078 0deg, #29334b 0deg)'
                          : `conic-gradient(#4ade80 ${resumeScore * 3.6}deg, #29334b 0deg)`
                      }}
                    >
                      <div className="circle-inner">
                        <strong>{resumeScore ?? '--'}</strong>
                        <small> / 100</small>
                      </div>
                    </div>

                    <h3>
                      {resumeScore === null
                        ? 'Score not detected'
                        : 'AI score detected'}
                    </h3>

                    <p>
                      {resumeScore === null
                        ? 'Ask the AI to provide a score out of 100.'
                        : 'Based on the score format returned in the AI feedback.'}
                    </p>
                  </div>

                </div>

                <div className="dashboard-feedback" id="feedback">
                  <div className="feedback-heading">
                    <div>
                      <span>AI GENERATED REPORT</span>
                      <h2>Detailed Resume Feedback</h2>
                    </div>

                    <span className="ai-badge">
                      ✦ AI INSIGHTS
                    </span>
                  </div>

                  <pre>{analysis}</pre>
                </div>

                <div className="dashboard-footer">
                  <span>✦ ResumeIQ AI Career Assistant</span>
                  <span>Keep improving. Keep growing.</span>
                </div>

              </div>
            </div>
          )}
        </section>

      </main>

      <footer className="site-footer">
        <h3>✦ ResumeIQ</h3>
        <p>Build smarter resumes. Build a brighter future.</p>
        <small>© 2026 ResumeIQ. All rights reserved.</small>
      </footer>

    </div>
  )
}

export default App
