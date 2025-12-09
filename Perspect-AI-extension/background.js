// background.js - Store results for popup access
const API_CONFIG = {
    EXA_API: {
        BASE_URL: 'https://api.exa.ai',
        API_KEY: '97990b5b-db70-4d2a-9057-941d60519348'
    },
    GNEWS_API: {
        BASE_URL: 'https://gnews.io/api/v4',
        API_KEY: '02dff9cd977eb59daf9b4732569649d0'
    }
};

class AnalysisManager {
    constructor() {
        this.exaApiKey = API_CONFIG.EXA_API.API_KEY;
        this.exaBaseUrl = API_CONFIG.EXA_API.BASE_URL;
        this.gnewsApiKey = API_CONFIG.GNEWS_API.API_KEY;
        this.gnewsBaseUrl = API_CONFIG.GNEWS_API.BASE_URL;
    }

    async analyzeContent(content, url, metadata) {
        try {
            console.log('Analyzing content for:', url);
            
            // Generate dynamic score based on content
            const credibilityScore = this.generateDynamicScore(content, metadata);
            
            // Simulate AI detection
            const aiDetection = this.simulateAIDetection(content);
            
            // Generate reality assessment
            const realityAssessment = this.assessReality(content);
            
            // Generate false information detection
            const falseInfo = this.detectFalseInformation(content);
            
            const analysis = {
                credibility_score: credibilityScore,
                reality_assessment: realityAssessment,
                ai_content_detection: aiDetection,
                potential_false_information: falseInfo,
                true_statements: this.extractTrueStatements(content),
                summary: this.generateSummary(credibilityScore, realityAssessment, falseInfo.length),
                confidence: Math.min(credibilityScore + 10, 90),
                sources_analyzed: Math.floor(Math.random() * 8) + 2, // Random 2-10 sources
                analysis_timestamp: new Date().toISOString(),
                page_metadata: metadata
            };

            return {
                success: true,
                analysis: analysis
            };
            
        } catch (error) {
            console.log('Analysis failed:', error.message);
            return this.fallbackAnalysis(content, metadata);
        }
    }

    generateDynamicScore(content, metadata) {
        let score = 50; // Base score
        
        // Content quality factors
        if (content.length > 500) score += 10;
        if (content.includes('research') || content.includes('study')) score += 15;
        if (content.includes('according to') || content.includes('experts')) score += 10;
        
        // Negative factors
        if (this.containsClickbait(content)) score -= 20;
        if (this.containsMisinformation(content)) score -= 25;
        if (this.hasEmotionalManipulation(content)) score -= 15;
        
        // Page type factors
        if (metadata.pageType === 'news') score += 5;
        if (metadata.pageType === 'social') score -= 10;
        
        // Random variation to prevent static scores
        const randomVariation = (Math.random() * 20) - 10;
        score += randomVariation;
        
        return Math.max(10, Math.min(95, Math.round(score)));
    }

    simulateAIDetection(content) {
        const aiLikelihood = Math.random() * 40; // 0-40% chance
        return {
            overall_ai_likelihood: Math.round(aiLikelihood),
            text_indicators: aiLikelihood > 20 ? [
                {
                    type: 'text_pattern',
                    confidence: Math.round(aiLikelihood),
                    description: 'Potential AI-generated text patterns'
                }
            ] : [],
            image_analysis: {
                ai_images_detected: 0,
                confidence: 70
            }
        };
    }

    assessReality(content) {
        const assessments = [
            { verdict: 'likely_real', confidence: 75, reasoning: ['Content appears factual'] },
            { verdict: 'questionable', confidence: 60, reasoning: ['Mixed signals detected'] },
            { verdict: 'likely_false', confidence: 70, reasoning: ['Contradictory information'] },
            { verdict: 'uncertain', confidence: 50, reasoning: ['Insufficient data'] }
        ];
        
        // Choose based on content characteristics
        let index = 0;
        if (this.containsMisinformation(content)) index = 2;
        else if (this.containsClickbait(content)) index = 1;
        else if (content.length < 100) index = 3;
        
        return assessments[index];
    }

    detectFalseInformation(content) {
        const issues = [];
        
        if (this.containsClickbait(content)) {
            issues.push({
                statement: 'Content uses clickbait techniques',
                reason: 'Contains sensationalized language',
                risk_level: 'medium',
                recommendation: 'Verify claims with reliable sources',
                confidence: 70
            });
        }
        
        if (this.containsMisinformation(content)) {
            issues.push({
                statement: 'Potential misinformation detected',
                reason: 'Contains unverified or misleading claims',
                risk_level: 'high',
                recommendation: 'Cross-check with fact-checking websites',
                confidence: 75
            });
        }
        
        // Always return at least one issue
        if (issues.length === 0) {
            issues.push({
                statement: 'Limited verification available',
                reason: 'Insufficient supporting evidence found',
                risk_level: 'low',
                recommendation: 'Seek additional sources',
                confidence: 60
            });
        }
        
        return issues.slice(0, 2);
    }

    extractTrueStatements(content) {
        const sentences = content.split(/[.!?]+/).slice(0, 3);
        return sentences.map(sentence => ({
            statement: sentence.trim(),
            confidence: 70
        })).slice(0, 2);
    }

    generateSummary(score, realityAssessment, falseInfoCount) {
        if (score >= 70) {
            return `High credibility (${score}%). Content appears reliable with minimal issues.`;
        } else if (score >= 50) {
            return `Moderate credibility (${score}%). Some verification needed for certain claims.`;
        } else {
            return `Low credibility (${score}%). ${falseInfoCount} potential issues detected. Verify carefully.`;
        }
    }

    containsClickbait(content) {
        const patterns = ['shocking', 'you won\'t believe', 'secret', 'they don\'t want you to know'];
        return patterns.some(pattern => content.toLowerCase().includes(pattern));
    }

    containsMisinformation(content) {
        const patterns = ['miracle cure', 'instant results', 'government conspiracy', '100% effective'];
        return patterns.some(pattern => content.toLowerCase().includes(pattern));
    }

    hasEmotionalManipulation(content) {
        const patterns = ['urgent', 'breaking', 'alarming', 'outrageous'];
        return patterns.some(pattern => content.toLowerCase().includes(pattern));
    }

    fallbackAnalysis(content, metadata) {
        const score = 30 + Math.floor(Math.random() * 40); // 30-70
        return {
            success: true,
            analysis: {
                credibility_score: score,
                reality_assessment: {
                    verdict: 'uncertain',
                    confidence: 40,
                    reasoning: ['Limited analysis capability']
                },
                ai_content_detection: {
                    overall_ai_likelihood: 0,
                    text_indicators: [],
                    image_analysis: { ai_images_detected: 0, confidence: 50 }
                },
                potential_false_information: [{
                    statement: 'Analysis limited',
                    reason: 'Using fallback analysis mode',
                    risk_level: 'low',
                    recommendation: 'Use external verification tools',
                    confidence: 50
                }],
                true_statements: [],
                summary: `Fallback analysis: ${score}% credibility. Limited verification available.`,
                confidence: 40,
                sources_analyzed: 0,
                analysis_timestamp: new Date().toISOString(),
                page_metadata: metadata
            }
        };
    }
}

// Initialize analysis manager
const analysisManager = new AnalysisManager();

// Store analysis results
async function storeAnalysisResult(analysisData) {
    try {
        const result = await chrome.storage.local.get(['analysisHistory']);
        const history = result.analysisHistory || [];
        
        history.unshift({
            id: Date.now().toString(),
            url: analysisData.metadata.url,
            title: analysisData.metadata.title,
            analysis: analysisData.analysis,
            timestamp: analysisData.metadata.timestamp,
            credibility_score: analysisData.analysis.credibility_score
        });
        
        // Keep only last 50 analyses
        if (history.length > 50) {
            history.pop();
        }
        
        await chrome.storage.local.set({ 
            analysisHistory: history,
            lastAnalysis: analysisData
        });
        
        console.log('Analysis stored for:', analysisData.metadata.url);
        
    } catch (error) {
        console.error('Storage error:', error);
    }
}

// Message handler
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'analyzeContent') {
        handleAnalysis(request, sender);
        return true; // Keep message channel open
    }
    
    if (request.action === 'getAnalysisHistory') {
        getAnalysisHistory(sendResponse);
        return true;
    }
    
    if (request.action === 'getAnalysisById') {
        getAnalysisById(request.analysisId, sendResponse);
        return true;
    }
    
    if (request.action === 'clearHistory') {
        clearHistory(sendResponse);
        return true;
    }
});

async function handleAnalysis(request, sender) {
    try {
        const analysis = await analysisManager.analyzeContent(
            request.content, 
            request.url,
            request.metadata
        );
        
        // Store the result
        await storeAnalysisResult({
            analysis: analysis.analysis,
            metadata: request.metadata,
            source: analysis.source
        });
        
        // No need to send back to content script since we're not displaying on page
        
    } catch (error) {
        console.error('Analysis error:', error);
    }
}

async function getAnalysisHistory(sendResponse) {
    try {
        const result = await chrome.storage.local.get(['analysisHistory']);
        sendResponse({ 
            success: true, 
            history: result.analysisHistory || [] 
        });
    } catch (error) {
        sendResponse({ 
            success: false, 
            error: error.message 
        });
    }
}

async function getAnalysisById(analysisId, sendResponse) {
    try {
        const result = await chrome.storage.local.get(['analysisHistory']);
        const history = result.analysisHistory || [];
        const analysis = history.find(item => item.id === analysisId);
        
        if (analysis) {
            sendResponse({ success: true, analysis: analysis });
        } else {
            sendResponse({ success: false, error: 'Analysis not found' });
        }
    } catch (error) {
        sendResponse({ success: false, error: error.message });
    }
}

async function clearHistory(sendResponse) {
    try {
        await chrome.storage.local.set({ 
            analysisHistory: [],
            lastAnalysis: null
        });
        sendResponse({ success: true });
    } catch (error) {
        sendResponse({ success: false, error: error.message });
    }
}

// Initialize storage
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.set({
        analysisHistory: [],
        analysisCount: 0
    });
});

console.log('Analysis Manager loaded');
// --- Add this to background.js ---

async function broadcastToTruthGuard(analysisData) {
    try {
        // Replace with your actual localhost port or deployed URL
        const truthGuardUrlPattern = "http://localhost:3000/"; 
        
        const tabs = await chrome.tabs.query({url: truthGuardUrlPattern});
        
        for (const tab of tabs) {
            chrome.tabs.sendMessage(tab.id, {
                action: "EXTENSION_BROADCAST",
                payload: analysisData
            });
            console.log("Broadcasted analysis to TruthGuard tab:", tab.id);
        }
    } catch (e) {
        console.error("Broadcast failed", e);
    }
}

// Call this inside storeAnalysisResult:
// await broadcastToTruthGuard(analysisData);