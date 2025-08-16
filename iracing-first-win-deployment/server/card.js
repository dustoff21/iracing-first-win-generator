const { createCanvas } = require('canvas');

// Color palette
const COLORS = {
  offBlack: '#0B0B0C',
  cream: '#F6F3EC',
  accent: '#FF6B35',
  gray: '#666666'
};

// Card dimensions
const CARD_SIZES = {
  '1920x1080': { width: 1920, height: 1080 },
  '1080x1350': { width: 1080, height: 1350 }
};

async function generateCard({ memberData, raceResults, size, memberId }) {
  const dimensions = CARD_SIZES[size] || CARD_SIZES['1920x1080'];
  const { width, height } = dimensions;
  
  // Create canvas with 300 DPI equivalent scaling
  const scale = 300 / 72; // 300 DPI vs 72 DPI
  const canvas = createCanvas(width * scale, height * scale);
  const ctx = canvas.getContext('2d');
  
  // Scale context for high DPI
  ctx.scale(scale, scale);
  
  // Background
  ctx.fillStyle = COLORS.cream;
  ctx.fillRect(0, 0, width, height);
  
  // Layout calculations
  const isLandscape = width > height;
  const leftThird = isLandscape ? width / 3 : width;
  
  // Draw car placeholder area (left third for landscape)
  if (isLandscape) {
    ctx.fillStyle = COLORS.offBlack;
    ctx.fillRect(0, 0, leftThird, height);
    
    // Car placeholder
    ctx.fillStyle = COLORS.cream;
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FORMULA VEE', leftThird / 2, height / 2 - 50);
    ctx.font = '24px Arial';
    ctx.fillText('Car Image', leftThird / 2, height / 2 + 20);
    ctx.fillText('Placeholder', leftThird / 2, height / 2 + 50);
  }
  
  // Right side content area
  const contentX = isLandscape ? leftThird + 40 : 40;
  const contentWidth = isLandscape ? (width * 2) / 3 - 80 : width - 80;
  const contentY = isLandscape ? 60 : height / 3;
  
  ctx.fillStyle = COLORS.offBlack;
  ctx.textAlign = 'left';
  
  // Main headline
  ctx.font = 'bold 72px Arial';
  const headline = raceResults.isFirstWin ? 'FIRST WIN' : 'BEST FINISH';
  ctx.fillText(headline, contentX, contentY);
  
  // Series subtitle
  ctx.font = 'bold 36px Arial';
  ctx.fillText('Formula Vee', contentX, contentY + 60);
  
  // Race details
  const race = raceResults.race;
  let yPos = contentY + 140;
  
  ctx.font = '28px Arial';
  
  // Track name
  const trackName = race.track?.track_name || race.track_name || 'Unknown Track';
  ctx.fillText(`Track: ${trackName}`, contentX, yPos);
  yPos += 40;
  
  // Date
  const raceDate = race.session_start_time || race.start_time;
  if (raceDate) {
    const date = new Date(raceDate).toLocaleDateString();
    ctx.fillText(`Date: ${date}`, contentX, yPos);
    yPos += 40;
  }
  
  // Position
  const startPos = race.starting_position || race.start_position || 'N/A';
  const finishPos = race.finish_position || race.finishing_position || 'N/A';
  ctx.fillText(`Position: ${startPos} → ${finishPos}`, contentX, yPos);
  yPos += 40;
  
  // Best lap
  if (race.best_lap_time) {
    const lapTime = formatLapTime(race.best_lap_time);
    ctx.fillText(`Best Lap: ${lapTime}`, contentX, yPos);
    yPos += 40;
  }
  
  // Member stats section
  yPos += 20;
  ctx.font = 'bold 32px Arial';
  ctx.fillText('Driver Stats', contentX, yPos);
  yPos += 50;
  
  ctx.font = '24px Arial';
  
  // iRating
  const iRating = memberData.irating || 'N/A';
  ctx.fillText(`iRating: ${iRating}`, contentX, yPos);
  yPos += 35;
  
  // Safety Rating
  const safetyRating = memberData.safety_rating || 'N/A';
  ctx.fillText(`Safety Rating: ${safetyRating}`, contentX, yPos);
  yPos += 35;
  
  // License
  const license = memberData.license_level || 'N/A';
  ctx.fillText(`License: ${license}`, contentX, yPos);
  yPos += 35;
  
  // Total wins
  const totalWins = memberData.wins || 0;
  ctx.fillText(`Total Wins: ${totalWins}`, contentX, yPos);
  
  // Add sparkline chart if space allows
  if (isLandscape && raceResults.allResults && raceResults.allResults.length > 1) {
    await drawSparkline(ctx, raceResults.allResults, contentX, yPos + 60, contentWidth - 100, 80);
  }
  
  // Member ID watermark
  ctx.font = '16px Arial';
  ctx.fillStyle = COLORS.gray;
  ctx.textAlign = 'right';
  ctx.fillText(`#${memberId}`, width - 20, height - 20);
  
  // Convert to PNG buffer
  return canvas.toBuffer('image/png');
}

function formatLapTime(timeInSeconds) {
  if (!timeInSeconds || timeInSeconds <= 0) return 'N/A';
  
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = (timeInSeconds % 60).toFixed(3);
  
  return `${minutes}:${seconds.padStart(6, '0')}`;
}

async function drawSparkline(ctx, results, x, y, width, height) {
  if (!results || results.length < 2) return;
  
  // Extract iRating progression (if available)
  const ratings = results.map(r => r.new_irating || r.irating || 1200);
  const minRating = Math.min(...ratings);
  const maxRating = Math.max(...ratings);
  const range = maxRating - minRating || 100;
  
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  
  ratings.forEach((rating, index) => {
    const plotX = x + (index / (ratings.length - 1)) * width;
    const plotY = y + height - ((rating - minRating) / range) * height;
    
    if (index === 0) {
      ctx.moveTo(plotX, plotY);
    } else {
      ctx.lineTo(plotX, plotY);
    }
  });
  
  ctx.stroke();
  
  // Add labels
  ctx.fillStyle = COLORS.gray;
  ctx.font = '14px Arial';
  ctx.textAlign = 'left';
  ctx.fillText('iRating Progression', x, y - 10);
}

module.exports = {
  generateCard
};
