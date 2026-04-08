const Sentiment = require('sentiment');
const OpenAI = require('openai');

const sentiment = new Sentiment();

// Initialize OpenAI client (API key from env)
const openai = process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here_optional'
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

/**
 * Analyze sentiment of complaint text
 */
const analyzeSentiment = (text) => {
    const result = sentiment.analyze(text);

    let label = 'Neutral';
    if (result.score > 2) label = 'Positive';
    else if (result.score < -2) label = 'Negative';

    // Normalize score to 0-1 range
    const normalizedScore = Math.max(0, Math.min(1, (result.score + 10) / 20));

    return {
        score: normalizedScore,
        label,
        rawScore: result.score,
        comparative: result.comparative
    };
};

/**
 * Determine severity based on keywords and sentiment
 */
const determineSeverity = (text, category, sentimentScore) => {
    const lowerText = text.toLowerCase();

    const criticalKeywords = [
        'emergency', 'urgent', 'dangerous', 'life-threatening', 'severe', 'critical',
        'accident', 'collapse', 'death', 'dying', 'electrocution', 'explosion',
        'hazardous', 'toxic', 'contaminated', 'sinkhole', 'structural failure'
    ];
    const highKeywords = [
        'major', 'serious', 'broken', 'flooding', 'leak', 'fire', 'overflow',
        'burst', 'massive', 'widespread', 'blackout', 'outage', 'sewage',
        'power cut', 'no water', 'road block', 'cave in'
    ];
    const mediumKeywords = [
        'issue', 'problem', 'concern', 'damaged', 'cracked', 'faulty',
        'intermittent', 'slow', 'delayed', 'partial', 'noisy', 'smell',
        'overflowing', 'irregular', 'complaint'
    ];

    if (criticalKeywords.some(keyword => lowerText.includes(keyword))) {
        return 'Critical';
    }
    if (highKeywords.some(keyword => lowerText.includes(keyword))) {
        return 'High';
    }
    if (mediumKeywords.some(keyword => lowerText.includes(keyword))) {
        return 'Medium';
    }
    if (sentimentScore < 0.3) return 'High';
    if (sentimentScore < 0.5) return 'Medium';

    return 'Low';
};

/**
 * Generate category suggestions based on text analysis
 */
const suggestCategory = (text) => {
    const lowerText = text.toLowerCase();

    const categoryKeywords = {
        'Road': ['road', 'street', 'pothole', 'traffic', 'sidewalk', 'pavement', 'crossing',
            'highway', 'lane', 'bridge', 'signal', 'speed bump', 'divider', 'footpath',
            'manhole', 'crack', 'asphalt', 'tar'],
        'Water': ['water', 'leak', 'pipe', 'drainage', 'flood', 'sewage', 'tap', 'supply',
            'pipeline', 'borewell', 'tank', 'contamination', 'dirty water', 'no water',
            'low pressure', 'waterlog', 'gutter', 'drain'],
        'Electricity': ['electricity', 'power', 'light', 'pole', 'wire', 'transformer', 'outage',
            'blackout', 'voltage', 'meter', 'cable', 'streetlight', 'fuse', 'circuit',
            'generator', 'electrocution', 'spark', 'short circuit'],
        'Garbage': ['garbage', 'waste', 'trash', 'dump', 'cleanliness', 'sanitation', 'bin',
            'litter', 'junk', 'debris', 'smell', 'stink', 'dirty', 'unhygienic',
            'disposal', 'recycle', 'compost', 'landfill']
    };

    let maxMatches = 0;
    let suggestedCategory = 'Other';

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
        const matches = keywords.filter(keyword => lowerText.includes(keyword)).length;
        if (matches > maxMatches) {
            maxMatches = matches;
            suggestedCategory = category;
        }
    }

    return suggestedCategory;
};

/**
 * Calculate clustering score
 */
const assignCluster = (text, category) => {
    const words = text.toLowerCase().split(' ').filter(w => w.length > 4);
    const keyWord = words[0] || 'default';
    const categoryHash = category.charCodeAt(0) % 5;
    const wordHash = keyWord.charCodeAt(0) % 2;
    return categoryHash * 2 + wordHash;
};

/**
 * Calculate urgency score (0-100)
 */
const calculateUrgency = (sentimentScore, severity, category) => {
    let urgency = 0;

    // Severity contribution (0-40)
    const severityScores = { 'Critical': 40, 'High': 30, 'Medium': 20, 'Low': 10 };
    urgency += severityScores[severity] || 10;

    // Sentiment contribution (0-30) — lower sentiment = higher urgency
    urgency += Math.round((1 - sentimentScore) * 30);

    // Category contribution (0-30)
    const categoryUrgency = { 'Electricity': 30, 'Water': 25, 'Road': 20, 'Garbage': 15, 'Other': 10 };
    urgency += categoryUrgency[category] || 10;

    return Math.min(100, urgency);
};

/**
 * Generate policy insight using OpenAI GPT
 * Falls back to rule-based if API key not available
 */
const generatePolicyInsight = async (complaints, category) => {
    if (openai && complaints.length > 0) {
        try {
            const complaintTexts = complaints.slice(0, 20).map(c => c.description).join('\n- ');

            const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are a policy analyst for a municipal government. Analyze citizen complaints and provide actionable policy recommendations. Be specific and practical."
                    },
                    {
                        role: "user",
                        content: `Analyze these ${category} complaints (${complaints.length} total) and provide a brief policy recommendation (2-3 sentences):\n\n- ${complaintTexts}`
                    }
                ],
                max_tokens: 200,
                temperature: 0.7,
            });

            return completion.choices[0].message.content.trim();
        } catch (error) {
            console.error('OpenAI API Error:', error.message);
        }
    }

    // Enhanced rule-based fallback
    const count = complaints.length;
    const highSeverity = complaints.filter(c => c.severity === 'Critical' || c.severity === 'High').length;
    const avgSentiment = complaints.reduce((sum, c) => sum + (c.aiAnalysis?.sentimentScore || 0.5), 0) / count;

    const urgencyNote = highSeverity > count * 0.5
        ? ' URGENT: Over 50% of complaints are high/critical severity — immediate action required.'
        : '';

    const sentimentNote = avgSentiment < 0.4
        ? ' Citizen sentiment is significantly negative, indicating strong public dissatisfaction.'
        : '';

    const categoryInsights = {
        'Road': `${count} road-related complaints detected across the monitored area. Infrastructure assessment indicates potential systemic deterioration requiring a prioritized repair program.${urgencyNote}${sentimentNote} Recommend: (1) Deploy rapid pothole patching crew within 48 hours for critical areas, (2) Commission a comprehensive road condition survey, (3) Allocate emergency infrastructure repair budget.`,
        'Water': `${count} water supply issues reported. Analysis suggests potential pipeline integrity problems or distribution capacity issues.${urgencyNote}${sentimentNote} Recommend: (1) Conduct pressure testing on main distribution lines, (2) Deploy mobile water tankers to affected areas immediately, (3) Schedule pipeline replacement for chronic problem zones.`,
        'Electricity': `${count} power-related complaints filed. Pattern suggests grid reliability issues requiring infrastructure modernization.${urgencyNote}${sentimentNote} Recommend: (1) Priority inspection of transformers and substations in affected areas, (2) Trim vegetation near power lines, (3) Install smart grid monitoring for proactive fault detection.`,
        'Garbage': `${count} waste management complaints received. Data indicates collection frequency or coverage inadequacy.${urgencyNote}${sentimentNote} Recommend: (1) Increase waste collection frequency in high-complaint zones, (2) Deploy additional community bins at identified hotspots, (3) Launch public awareness campaign for waste segregation.`,
        'Other': `${count} general civic complaints registered spanning multiple domains.${urgencyNote}${sentimentNote} Recommend: (1) Cross-departmental review meeting to address multi-category issues, (2) Establish dedicated citizen liaison office, (3) Implement systematic follow-up protocol for all complaints.`
    };

    return categoryInsights[category] || categoryInsights['Other'];
};

/**
 * Main function to analyze a complaint
 */
const analyzeComplaint = async (complaintText, category) => {
    const sentimentResult = analyzeSentiment(complaintText);
    const severity = determineSeverity(complaintText, category, sentimentResult.score);
    const suggestedCategory = suggestCategory(complaintText);
    const clusterId = assignCluster(complaintText, category || suggestedCategory);
    const urgencyScore = calculateUrgency(sentimentResult.score, severity, category || suggestedCategory);

    return {
        sentimentScore: sentimentResult.score,
        sentimentLabel: sentimentResult.label,
        severity,
        suggestedCategory,
        clusterId,
        urgencyScore
    };
};

module.exports = {
    analyzeSentiment,
    determineSeverity,
    suggestCategory,
    assignCluster,
    calculateUrgency,
    generatePolicyInsight,
    analyzeComplaint
};
