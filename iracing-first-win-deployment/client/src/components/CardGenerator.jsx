import React, { useState } from 'react';

function CardGenerator({ sessionId, onLogout }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [cardGenerated, setCardGenerated] = useState(false);
  const [error, setError] = useState('');
  const [selectedSize, setSelectedSize] = useState('1920x1080');

  const generateCard = async (size) => {
    setIsGenerating(true);
    setError('');
    setCardGenerated(false);
    
    try {
      const response = await fetch('/api/generate-card', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          size,
          memberId: '1290750'
        }),
      });

      if (response.ok) {
        // Create blob from response
        const blob = await response.blob();
        
        // Create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `first-win-${size}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        setCardGenerated(true);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to generate card');
      }
    } catch (error) {
      setError('Network error occurred');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="card-generator">
      <div className="generator-header">
        <h2>Generate Your First Win Card</h2>
        <button onClick={onLogout} className="logout-button">Logout</button>
      </div>

      <div className="generator-content">
        <div className="size-selector">
          <h3>Choose Card Size</h3>
          <div className="size-options">
            <label className="size-option">
              <input
                type="radio"
                value="1920x1080"
                checked={selectedSize === '1920x1080'}
                onChange={(e) => setSelectedSize(e.target.value)}
              />
              <span>1920×1080 (Landscape)</span>
              <small>Perfect for Twitter, LinkedIn</small>
            </label>
            <label className="size-option">
              <input
                type="radio"
                value="1080x1350"
                checked={selectedSize === '1080x1350'}
                onChange={(e) => setSelectedSize(e.target.value)}
              />
              <span>1080×1350 (Portrait)</span>
              <small>Perfect for Instagram Stories</small>
            </label>
          </div>
        </div>

        <div className="generate-section">
          <button
            onClick={() => generateCard(selectedSize)}
            className="generate-button"
            disabled={isGenerating}
          >
            {isGenerating ? 'Generating...' : `Generate ${selectedSize} Card`}
          </button>

          {error && <div className="error-message">{error}</div>}
          
          {cardGenerated && (
            <div className="success-message">
              ✅ Card generated successfully! Check your downloads folder.
            </div>
          )}
        </div>

        <div className="info-section">
          <h3>What You'll Get</h3>
          <div className="feature-list">
            <div className="feature">
              <span className="feature-icon">🏆</span>
              <div>
                <strong>First Win Celebration</strong>
                <p>Highlights your first Formula Vee victory, or best finish if no wins yet</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">📊</span>
              <div>
                <strong>Real iRacing Data</strong>
                <p>Track name, race date, positions, lap times, and driver statistics</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">🎨</span>
              <div>
                <strong>Premium Design</strong>
                <p>Minimalist aesthetic with professional typography and layout</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">📱</span>
              <div>
                <strong>Social Ready</strong>
                <p>High-resolution PNG files optimized for social media sharing</p>
              </div>
            </div>
          </div>
        </div>

        <div className="tips-section">
          <h3>Tips</h3>
          <ul>
            <li>Use 1920×1080 for Twitter, LinkedIn, and Facebook posts</li>
            <li>Use 1080×1350 for Instagram Stories and vertical posts</li>
            <li>Cards are generated at 300 DPI for crisp, high-quality output</li>
            <li>Your iRating and Safety Rating are pulled from your current stats</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default CardGenerator;
