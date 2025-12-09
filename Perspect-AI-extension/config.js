// content.js - Fixed duplicate declaration issue
if (typeof API_CONFIG === 'undefined') {
    const API_CONFIG = {
        apiId: '97990b5b-db70-4d2a-9057-941d60519348',
        maxContentLength: 4000
    };
}

class ContentAnalyzer {
    constructor() {
        this.currentAnalysis = null;
        this.isAnalyzing = false;
    }

    async analyzePageContent() {
        if (this.isAnalyzing) return;
        
        this.isAnalyzing = true;
        this.showLoadingIndicator('Analyzing page content...');

        try {
            const content = this.extractContent();
            const url = window.location.href;

            // Send to background for API analysis
            chrome.runtime.sendMessage({
                action: 'analyzeContent',
                content: content,
                url: url,
                options: {
                    include_sources: true,
                    verify_facts: true,
                    analysis_type: 'comprehensive'
                }
            });

        } catch (error) {
            this.showError('Failed to analyze page: ' + error.message);
        } finally {
            this.isAnalyzing = false;
        }
    }

    extractContent() {
        // Remove unwanted elements
        const unwantedSelectors = [
            'script', 'style', 'nav', 'header', 'footer', 
            'aside', '.ad', '.advertisement', '.social-share',
            '.comments', '.popup', '.modal'
        ].join(',');

        const elements = document.querySelectorAll(unwantedSelectors);
        elements.forEach(el => el.remove());

        // Extract main content
        const mainContent = document.querySelector('main') || 
                           document.querySelector('article') ||
                           document.querySelector('[role="main"]') ||
                           document.querySelector('.content') ||
                           document.body;

        let text = mainContent.textContent
            .replace(/\s+/g, ' ')
            .trim()
            .substring(0, 4000);

        return text;
    }

    displayResults(analysisResult) {
        this.removeExistingUI();
        
        if (analysisResult.success && analysisResult.analysis) {
            const analysis = analysisResult.analysis;
            this.createAnalysisUI(analysis);
        } else if (analysisResult.fallback) {
            this.createAnalysisUI(analysisResult.analysis);
            this.showFallbackWarning();
        } else {
            this.showError(analysisResult.error || 'Analysis failed');
        }
    }

    createAnalysisUI(analysis) {
        const ui = document.createElement('div');
        ui.id = 'truth-analyzer-results';
        ui.className = 'truth-analyzer-container';
        
        ui.innerHTML = this.generateAnalysisHTML(analysis);
        document.body.appendChild(ui);
        
        this.addEventListeners(ui);
    }

    generateAnalysisHTML(analysis) {
        return `
            <div class="truth-analyzer-panel">
                <div class="truth-analyzer-header">
                    <h3>Perspect AI</h3>
                    <button class="truth-analyzer-close">&times;</button>
                </div>
                
                <div class="truth-analyzer-body">
                    <div class="credibility-score">
                        <div class="score-label">Credibility Score</div>
                        <div class="score-value ${this.getScoreClass(analysis.credibility_score)}">
                            ${analysis.credibility_score}/100
                        </div>
                    </div>
                    
                    ${analysis.true_statements && analysis.true_statements.length > 0 ? `
                        <div class="statements-section true">
                            <h4>✅ Verified Facts</h4>
                            <ul>
                                ${analysis.true_statements.map(stmt => 
                                    typeof stmt === 'string' ? `<li>${stmt}</li>` : 
                                    `<li>${stmt.claim || stmt}</li>`
                                ).join('')}
                            </ul>
                        </div>
                    ` : ''}
                    
                    ${analysis.false_statements && analysis.false_statements.length > 0 ? `
                        <div class="statements-section false">
                            <h4>❌ False Claims</h4>
                            <ul>
                                ${analysis.false_statements.map(stmt => 
                                    typeof stmt === 'string' ? `<li>${stmt}</li>` : 
                                    `<li>${stmt.claim || stmt}</li>`
                                ).join('')}
                            </ul>
                        </div>
                    ` : ''}
                    
                    ${analysis.potential_misinformation && analysis.potential_misinformation.length > 0 ? `
                        <div class="statements-section warning">
                            <h4>⚠️ Needs Verification</h4>
                            <ul>
                                ${analysis.potential_misinformation.map(stmt => `<li>${stmt}</li>`).join('')}
                            </ul>
                        </div>
                    ` : ''}
                    
                    <div class="analysis-summary">
                        <h4>Summary</h4>
                        <p>${analysis.summary || 'No summary available.'}</p>
                    </div>
                </div>
                
                <div class="truth-analyzer-footer">
                    <button class="truth-analyzer-reanalyze">Re-analyze</button>
                    <button class="truth-analyzer-feedback">Feedback</button>
                </div>
            </div>
        `;
    }

    getScoreClass(score) {
        if (score >= 80) return 'high';
        if (score >= 60) return 'medium';
        return 'low';
    }

    showLoadingIndicator(message = 'Analyzing content...') {
        this.removeExistingUI();
        
        const loading = document.createElement('div');
        loading.id = 'truth-analyzer-loading';
        loading.innerHTML = `
            <div class="truth-analyzer-loading">
                <div class="spinner"></div>
                <p>${message}</p>
            </div>
        `;
        document.body.appendChild(loading);
    }

    showError(message) {
        this.removeExistingUI();
        
        const error = document.createElement('div');
        error.id = 'truth-analyzer-error';
        error.innerHTML = `
            <div class="truth-analyzer-error">
                <p>❌ ${message}</p>
                <button onclick="this.parentElement.remove()">Dismiss</button>
            </div>
        `;
        document.body.appendChild(error);
    }

    showFallbackWarning() {
        const warning = document.createElement('div');
        warning.style.cssText = `
            position: fixed;
            top: 60px;
            right: 10px;
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            padding: 8px 12px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 10001;
        `;
        warning.innerHTML = '⚠️ Using local analysis (API unavailable)';
        document.body.appendChild(warning);
        setTimeout(() => warning.remove(), 5000);
    }

    removeExistingUI() {
        const elements = [
            'truth-analyzer-results',
            'truth-analyzer-loading', 
            'truth-analyzer-error'
        ];
        
        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.remove();
        });
    }

    addEventListeners(ui) {
        // Close button
        ui.querySelector('.truth-analyzer-close').addEventListener('click', () => {
            this.removeExistingUI();
        });

        // Re-analyze button
        ui.querySelector('.truth-analyzer-reanalyze').addEventListener('click', () => {
            this.analyzePageContent();
        });

        // Feedback button
        ui.querySelector('.truth-analyzer-feedback').addEventListener('click', () => {
            this.openFeedbackModal();
        });
    }

    openFeedbackModal() {
        const feedback = prompt('Please provide feedback on this analysis:');
        if (feedback) {
            chrome.runtime.sendMessage({
                action: 'submitFeedback',
                feedback: feedback,
                analysis: this.currentAnalysis
            });
        }
    }
}

// Initialize only once
if (typeof contentAnalyzer === 'undefined') {
    var contentAnalyzer = new ContentAnalyzer();
}

// Message listener for background communication
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
        case 'analyzePage':
            contentAnalyzer.analyzePageContent();
            break;
        case 'displayAnalysis':
            contentAnalyzer.displayResults(request.result);
            break;
        case 'analysisError':
            contentAnalyzer.showError(request.error);
            break;
    }
});

// Auto-analyze on page load for certain sites
if (window.location.href.match(/(news|blog|articles|reddit|twitter|facebook)\./)) {
    setTimeout(() => {
        if (contentAnalyzer && !contentAnalyzer.isAnalyzing) {
            contentAnalyzer.analyzePageContent();
        }
    }, 3000);
}