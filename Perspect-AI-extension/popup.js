// popup.js - Analysis history viewer
document.addEventListener('DOMContentLoaded', function() {
    initializePopup();
    
    // Event listeners
    document.getElementById('analyzeCurrent').addEventListener('click', analyzeCurrentPage);
    document.getElementById('clearHistory').addEventListener('click', clearHistory);
});

let currentAnalysis = null;
let analysisHistory = [];

async function initializePopup() {
    await loadAnalysisHistory();
    displayHistoryList();
}

async function loadAnalysisHistory() {
    try {
        const response = await new Promise((resolve) => {
            chrome.runtime.sendMessage({ action: 'getAnalysisHistory' }, resolve);
        });
        
        if (response.success) {
            analysisHistory = response.history;
        }
    } catch (error) {
        console.error('Failed to load history:', error);
    }
}

function displayHistoryList() {
    const historyList = document.getElementById('historyList');
    
    if (analysisHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <div class="icon">📊</div>
                <p>No analysis history</p>
                <small>Analyze pages to see results here</small>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = analysisHistory.map(item => `
        <div class="history-item" data-id="${item.id}">
            <div class="history-title">${item.title || 'Untitled'}</div>
            <div class="history-url">${item.url}</div>
            <div class="history-meta">
                <span>${formatDate(item.timestamp)}</span>
                <span class="history-score ${getScoreClass(item.credibility_score)}">
                    ${item.credibility_score}%
                </span>
            </div>
        </div>
    `).join('');
    
    // Add click listeners
    historyList.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const analysisId = item.getAttribute('data-id');
            showAnalysis(analysisId);
            
            // Update active state
            historyList.querySelectorAll('.history-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    // Show first analysis by default
    if (analysisHistory.length > 0) {
        const firstItem = historyList.querySelector('.history-item');
        firstItem.classList.add('active');
        showAnalysis(firstItem.getAttribute('data-id'));
    }
}

async function showAnalysis(analysisId) {
    try {
        const response = await new Promise((resolve) => {
            chrome.runtime.sendMessage({ action: 'getAnalysisById', analysisId: analysisId }, resolve);
        });
        
        if (response.success) {
            currentAnalysis = response.analysis;
            displayAnalysis(currentAnalysis);
        } else {
            showError('Analysis not found');
        }
    } catch (error) {
        showError('Failed to load analysis: ' + error.message);
    }
}

function displayAnalysis(analysis) {
    // Hide empty state and show analysis
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('analysisContent').style.display = 'block';
    document.getElementById('analysisHeader').style.display = 'block';
    
    // Update header
    document.getElementById('analysisTitle').textContent = analysis.title || 'Analysis Report';
    document.getElementById('analysisUrl').textContent = analysis.url;
    
    // Update overview
    const overview = analysis.analysis;
    document.getElementById('analysisOverview').innerHTML = `
        <div class="overview-card">
            <div class="overview-value ${getScoreClass(overview.credibility_score)}">
                ${overview.credibility_score}%
            </div>
            <div class="overview-label">Credibility</div>
        </div>
        <div class="overview-card">
            <div class="overview-value">${overview.sources_analyzed}</div>
            <div class="overview-label">Sources</div>
        </div>
        <div class="overview-card">
            <div class="overview-value">${overview.confidence}%</div>
            <div class="overview-label">Confidence</div>
        </div>
    `;
    
    // Update analysis content
    document.getElementById('analysisContent').innerHTML = `
        <!-- Reality Assessment -->
        <div class="section reality-assessment ${overview.reality_assessment.verdict}">
            <h3>Reality Assessment</h3>
            <div class="verdict-badge verdict-${overview.reality_assessment.verdict}">
                ${formatVerdict(overview.reality_assessment.verdict)}
            </div>
            <div style="margin-bottom: 8px;">
                <strong>Confidence:</strong> ${overview.reality_assessment.confidence}%
            </div>
            ${overview.reality_assessment.reasoning && overview.reality_assessment.reasoning.length > 0 ? `
                <div>
                    <strong>Reasons:</strong>
                    <ul style="margin: 8px 0; padding-left: 20px;">
                        ${overview.reality_assessment.reasoning.map(reason => `<li>${reason}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        </div>
        
        <!-- AI Detection -->
        ${overview.ai_content_detection && overview.ai_content_detection.overall_ai_likelihood > 20 ? `
            <div class="section ai-detection">
                <h3>AI Content Detection</h3>
                <div style="margin-bottom: 8px;">
                    <strong>AI Likelihood:</strong> ${overview.ai_content_detection.overall_ai_likelihood}%
                </div>
                ${overview.ai_content_detection.image_analysis && overview.ai_content_detection.image_analysis.ai_images_detected > 0 ? `
                    <div style="margin-bottom: 8px;">
                        <strong>AI Images Detected:</strong> ${overview.ai_content_detection.image_analysis.ai_images_detected}
                    </div>
                ` : ''}
            </div>
        ` : ''}
        
        <!-- Potential Issues -->
        ${overview.potential_false_information && overview.potential_false_information.length > 0 ? `
            <div class="section issues-section">
                <h3>⚠️ Potential Issues</h3>
                <div class="issues-list">
                    ${overview.potential_false_information.map(issue => `
                        <div class="issue-item">
                            <div class="issue-statement">${issue.statement}</div>
                            <div class="issue-reason">${issue.reason}</div>
                            <div class="issue-meta">
                                <span>Recommendation: ${issue.recommendation}</span>
                                <span class="risk-${issue.risk_level}">${issue.risk_level.toUpperCase()} RISK</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : ''}
        
        <!-- True Statements -->
        ${overview.true_statements && overview.true_statements.length > 0 ? `
            <div class="section">
                <h3>✅ Verified Information</h3>
                <ul style="margin: 0; padding-left: 20px;">
                    ${overview.true_statements.map(stmt => `<li>${stmt.statement}</li>`).join('')}
                </ul>
            </div>
        ` : ''}
        
        <!-- Summary -->
        <div class="section">
            <h3>Analysis Summary</h3>
            <p>${overview.summary}</p>
            <div style="font-size: 12px; color: #6c757d; margin-top: 8px;">
                Analyzed on ${formatDate(analysis.timestamp)}
            </div>
        </div>
    `;
}

async function analyzeCurrentPage() {
    const analyzeBtn = document.getElementById('analyzeCurrent');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const analysisContent = document.getElementById('analysisContent');
    
    // Show loading state
    analyzeBtn.disabled = true;
    emptyState.style.display = 'none';
    analysisContent.style.display = 'none';
    loadingState.style.display = 'block';
    
    try {
        // Get current active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (!tab) {
            throw new Error('No active tab found');
        }
        
        // Send message to content script to analyze the page
        chrome.tabs.sendMessage(tab.id, { action: 'analyzePage' }, async (response) => {
            if (chrome.runtime.lastError) {
                throw new Error('Cannot analyze this page');
            }
            
            // Wait a moment for analysis to complete, then reload history
            setTimeout(async () => {
                await loadAnalysisHistory();
                displayHistoryList();
                
                // Hide loading state
                loadingState.style.display = 'none';
                analyzeBtn.disabled = false;
            }, 2000);
        });
        
    } catch (error) {
        showError('Failed .,to analyze page: ' + error.message);
        loadingState.style.display = 'none';
        analyzeBtn.disabled = false;
    }
}

async function clearHistory() {
    if (confirm('Are you sure you want to clear all analysis history?')) {
        try {
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({ action: 'clearHistory' }, resolve);
            });
            
            if (response.success) {
                analysisHistory = [];
                displayHistoryList();
                
                // Reset view
                document.getElementById('analysisHeader').style.display = 'none';
                document.getElementById('analysisContent').style.display = 'none';
                document.getElementById('emptyState').style.display = 'block';
            }
        } catch (error) {
            showError('Failed to clear history: ' + error.message);
        }
    }
}

// Utility functions
function getScoreClass(score) {
    if (score >= 70) return 'score-high';
    if (score >= 50) return 'score-medium';
    return 'score-low';
}

function formatVerdict(verdict) {
    const verdictMap = {
        'likely_real': 'Likely Real',
        'likely_false': 'Likely False', 
        'questionable': 'Questionable',
        'uncertain': 'Uncertain'
    };
    return verdictMap[verdict] || verdict;
}

function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return date.toLocaleDateString();
}

function showError(message) {
    alert('Error: ' + message);
}

