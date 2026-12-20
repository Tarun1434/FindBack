const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'at', 'by', 'for', 'from', 'in', 'is', 'it', 'its',
  'my', 'near', 'of', 'on', 'or', 'that', 'the', 'this', 'to', 'was', 'were',
  'with', 'lost', 'found', 'item', 'very', 'some', 'one', 'color', 'colour',
]);

// Normalize text into unique meaningful lowercase keywords
export const extractKeywords = (text = '') => {
  if (typeof text !== 'string') return [];
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));

  return [...new Set(words)];
};

// Compute Dice similarity coefficient (0 to 1) plus matched keywords
export const computeKeywordSimilarity = (keywordsA, keywordsB) => {
  if (!keywordsA.length || !keywordsB.length) {
    return { ratio: 0, matched: [] };
  }

  const setB = new Set(keywordsB);
  const matched = keywordsA.filter((word) => setB.has(word));
  const ratio = (2 * matched.length) / (keywordsA.length + keywordsB.length);

  return { ratio, matched };
};

export const computeLocationScore = (locA = '', locB = '', maxPoints = 20) => {
  const normA = locA.trim().toLowerCase().replace(/\s+/g, ' ');
  const normB = locB.trim().toLowerCase().replace(/\s+/g, ' ');

  if (!normA || !normB) {
    return { score: 0, reason: null };
  }

  if (normA === normB) {
    return { score: maxPoints, reason: 'Exact same location' };
  }

  if (normA.includes(normB) || normB.includes(normA)) {
    return { score: Math.round(maxPoints * 0.9), reason: 'Matching location area' };
  }

  const wordsA = extractKeywords(normA);
  const wordsB = extractKeywords(normB);
  const { ratio, matched } = computeKeywordSimilarity(wordsA, wordsB);

  if (matched.length === 0) {
    return { score: 0, reason: null };
  }

  const score = Math.min(maxPoints, Math.round(maxPoints * ratio));
  return {
    score,
    reason: `Similar location keywords: ${matched.slice(0, 3).join(', ')}`,
  };
};

export const computeDateScore = (dateA, dateB, maxPoints = 20) => {
  const parsedA = new Date(dateA);
  const parsedB = new Date(dateB);

  if (Number.isNaN(parsedA.getTime()) || Number.isNaN(parsedB.getTime())) {
    return { score: 0, diffDays: null, reason: null };
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.abs(parsedA.getTime() - parsedB.getTime()) / msPerDay;
  const roundedDays = Math.round(diffDays);

  let ratio = 0;
  let reason = null;

  if (diffDays <= 0.99) {
    ratio = 1;
    reason = 'Reported on the same date';
  } else if (diffDays <= 1.5) {
    ratio = 0.85;
    reason = 'Dates are 1 day apart';
  } else if (diffDays <= 3.5) {
    ratio = 0.7;
    reason = `Dates are within ${roundedDays} days`;
  } else if (diffDays <= 7.5) {
    ratio = 0.5;
    reason = `Dates are within ${roundedDays} days`;
  } else if (diffDays <= 14.5) {
    ratio = 0.25;
    reason = `Dates are within ${roundedDays} days`;
  } else if (diffDays <= 30.5) {
    ratio = 0.1;
    reason = `Dates are within ${roundedDays} days`;
  }

  return {
    score: Math.round(maxPoints * ratio),
    diffDays: roundedDays,
    reason,
  };
};

export const classifyMatchScore = (score) => {
  if (score >= 75) {
    return { level: 'high', label: 'High potential match' };
  }
  if (score >= 50) {
    return { level: 'moderate', label: 'Moderate potential match' };
  }
  return { level: 'low', label: 'Low potential match' };
};

/**
 * Score a single candidate item against a source item using a 100-point rule-based system:
 * - Category similarity: 30 points
 * - Title keyword similarity (+ small description overlap fallback): 30 points
 * - Location similarity: 20 points
 * - Date proximity: 20 points
 */
export const calculateMatchScore = (sourceItem, candidateItem) => {
  const reasons = [];

  // 1. Category (30 pts)
  const categoryScore =
    sourceItem.category && sourceItem.category === candidateItem.category ? 30 : 0;
  if (categoryScore > 0) {
    reasons.push(`Same category (${candidateItem.category})`);
  }

  // 2. Title keywords (30 pts max)
  const sourceTitleKw = extractKeywords(sourceItem.title);
  const candidateTitleKw = extractKeywords(candidateItem.title);
  const titleSim = computeKeywordSimilarity(sourceTitleKw, candidateTitleKw);

  let keywordScore = Math.round(30 * titleSim.ratio);
  if (titleSim.matched.length > 0) {
    reasons.push(`Similar title keywords: ${titleSim.matched.slice(0, 4).join(', ')}`);
  }

  // Small bonus (capped at 30 total) if public descriptions share keywords
  if (keywordScore < 30) {
    const sourceDescKw = extractKeywords(sourceItem.description);
    const candidateDescKw = extractKeywords(candidateItem.description);
    const descSim = computeKeywordSimilarity(sourceDescKw, candidateDescKw);
    const descBonus = Math.min(30 - keywordScore, Math.round(6 * descSim.ratio));
    if (descBonus > 0 && descSim.matched.length > 0) {
      keywordScore += descBonus;
      reasons.push(`Shared description keywords: ${descSim.matched.slice(0, 3).join(', ')}`);
    }
  }

  // 3. Location similarity (20 pts)
  const locationResult = computeLocationScore(sourceItem.location, candidateItem.location, 20);
  if (locationResult.reason) {
    reasons.push(locationResult.reason);
  }

  // 4. Date proximity (20 pts)
  const dateResult = computeDateScore(sourceItem.date, candidateItem.date, 20);
  if (dateResult.reason) {
    reasons.push(dateResult.reason);
  }

  const totalScore = Math.min(
    100,
    categoryScore + keywordScore + locationResult.score + dateResult.score
  );
  const { level, label } = classifyMatchScore(totalScore);

  return {
    matchScore: totalScore,
    matchLevel: level,
    matchLabel: label,
    reasons,
    scoreBreakdown: {
      category: categoryScore,
      keywords: keywordScore,
      location: locationResult.score,
      date: dateResult.score,
    },
  };
};

// Compare source item against opposite-type candidate items and return sorted public match results
export const findMatchesForItem = (sourceItem, candidateItems = [], limit = 10) => {
  return candidateItems
    .map((candidate) => {
      const scored = calculateMatchScore(sourceItem, candidate);
      return {
        matchedItemId: candidate._id,
        title: candidate.title,
        description: candidate.description,
        category: candidate.category,
        type: candidate.type,
        image: candidate.image || '',
        location: candidate.location,
        date: candidate.date,
        status: candidate.status,
        ...scored,
      };
    })
    .filter((result) => result.matchScore > 0)
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      return new Date(b.date) - new Date(a.date);
    })
    .slice(0, limit);
};

// Score potential duplicate reports of the SAME type before a user submits a new report
export const findDuplicateCandidates = (draftInput, existingItems = [], threshold = 55) => {
  const draftTitleKw = extractKeywords(draftInput.title);

  return existingItems
    .map((existing) => {
      const reasons = [];

      const categoryScore =
        draftInput.category && draftInput.category === existing.category ? 30 : 0;
      if (categoryScore > 0) {
        reasons.push(`Same category (${existing.category})`);
      }

      const existingTitleKw = extractKeywords(existing.title);
      const titleSim = computeKeywordSimilarity(draftTitleKw, existingTitleKw);
      const titleScore = Math.round(35 * titleSim.ratio);
      if (titleSim.matched.length > 0) {
        reasons.push(`Similar title keywords: ${titleSim.matched.slice(0, 4).join(', ')}`);
      }

      const locationResult = computeLocationScore(draftInput.location, existing.location, 20);
      if (locationResult.reason) {
        reasons.push(locationResult.reason);
      }

      const dateResult = computeDateScore(draftInput.date, existing.date, 15);
      if (dateResult.reason) {
        reasons.push(dateResult.reason);
      }

      const similarityScore = Math.min(
        100,
        categoryScore + titleScore + locationResult.score + dateResult.score
      );

      return {
        _id: existing._id,
        title: existing.title,
        category: existing.category,
        type: existing.type,
        location: existing.location,
        date: existing.date,
        image: existing.image || '',
        status: existing.status,
        similarityScore,
        reasons,
      };
    })
    .filter((item) => item.similarityScore >= threshold)
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, 5);
};
