
const fetch = require('node-fetch');

const BASE_URL = 'https://members-ng.iracing.com';
const LOGIN_URL = `${BASE_URL}/auth`;

// Rate limiting
let lastRequest = 0;
const RATE_LIMIT_MS = 500; // 500ms between requests

async function rateLimit() {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequest;
  if (timeSinceLastRequest < RATE_LIMIT_MS) {
    await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_MS - timeSinceLastRequest));
  }
  lastRequest = Date.now();
}

async function login(email, password) {
  await rateLimit();
  
  const response = await fetch(LOGIN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: email,
      password: password
    })
  });

  if (!response.ok) {
    throw new Error(`Login failed: ${response.status} ${response.statusText}`);
  }

  // Extract cookies from response
  const cookies = response.headers.raw()['set-cookie'];
  if (!cookies || cookies.length === 0) {
    throw new Error('No authentication cookies received');
  }

  // Parse and format cookies for future requests
  const cookieString = cookies
    .map(cookie => cookie.split(';')[0])
    .join('; ');

  console.log('Login successful');
  return cookieString;
}

async function getMemberData(cookies, memberId) {
  await rateLimit();
  
  const response = await fetch(`${BASE_URL}/data/member/get?cust_ids=${memberId}`, {
    headers: {
      'Cookie': cookies
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch member data: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.members || data.members.length === 0) {
    throw new Error('No member data found');
  }

  return data.members[0];
}

async function getFormulaVeeResults(cookies, memberId) {
  await rateLimit();
  
  // Formula Vee series ID is typically 39
  const seriesId = 39;
  
  const response = await fetch(`${BASE_URL}/data/results/search_series?cust_id=${memberId}&series_id=${seriesId}&event_types=5`, {
    headers: {
      'Cookie': cookies
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch race results: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.data || data.data.length === 0) {
    console.log('No Formula Vee results found, fetching recent races...');
    return await getRecentRaces(cookies, memberId);
  }

  // Sort by date to find chronological order
  const sortedResults = data.data.sort((a, b) => new Date(a.session_start_time) - new Date(b.session_start_time));
  
  // Find first win (finish_position === 1)
  const firstWin = sortedResults.find(result => result.finish_position === 1);
  
  if (firstWin) {
    console.log('Found first win!');
    return {
      isFirstWin: true,
      race: firstWin,
      allResults: sortedResults
    };
  }

  // If no win found, return best finish
  const bestFinish = sortedResults.reduce((best, current) => 
    current.finish_position < best.finish_position ? current : best
  );

  console.log('No wins found, using best finish');
  return {
    isFirstWin: false,
    race: bestFinish,
    allResults: sortedResults
  };
}

async function getRecentRaces(cookies, memberId) {
  await rateLimit();
  
  const response = await fetch(`${BASE_URL}/data/stats/member_recent_races?cust_id=${memberId}`, {
    headers: {
      'Cookie': cookies
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch recent races: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.races || data.races.length === 0) {
    throw new Error('No race data found');
  }

  // Find Formula Vee races or use most recent
  const formulaVeeRaces = data.races.filter(race => 
    race.series_name && race.series_name.toLowerCase().includes('formula vee')
  );

  const racesToUse = formulaVeeRaces.length > 0 ? formulaVeeRaces : data.races;
  const bestRace = racesToUse[0]; // Most recent or first Formula Vee race

  return {
    isFirstWin: false,
    race: bestRace,
    allResults: racesToUse
  };
}

async function getMemberChartData(cookies, memberId, chartType = 1) {
  await rateLimit();
  
  const response = await fetch(`${BASE_URL}/data/member/chart_data?cust_id=${memberId}&chart_type=${chartType}&category_id=2`, {
    headers: {
      'Cookie': cookies
    }
  });

  if (!response.ok) {
    console.log(`Chart data not available: ${response.status}`);
    return null;
  }

  const data = await response.json();
  return data;
}

module.exports = {
  login,
  getMemberData,
  getFormulaVeeResults,
  getMemberChartData
};
