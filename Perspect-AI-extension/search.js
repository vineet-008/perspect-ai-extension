// search.js - Simplified for your API integration
class SearchEngine {
  constructor() {
    this.cache = new Map();
    this.searchHistory = [];
  }

  /**
   * Main method to verify claims using your API
   */
  async verifyClaims(claims, contentContext = '', options = {}) {
    console.log(`Verifying ${claims.length} claims using API`);

    const results = {};
    
    try {
      // Send to background for API processing
      const apiResults = await this.sendToBackgroundAPI(claims, contentContext);
      
      if (apiResults.success && apiResults.results) {
        Object.assign(results, apiResults.results);
      } else {
        // Fallback to local analysis if API fails
        for (const claim of claims) {
          results[claim] = await this.localClaimAnalysis(claim);
        }
      }
    } catch (error) {
      console.error('Claim verification failed:', error);
      for (const claim of claims) {
        results[claim] = this.getErrorResult(claim, error);
      }
    }

    return results;
  }

  /**
   * Send claims to your API via background script
   */
  async sendToBackgroundAPI(claims, contentContext) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        action: 'searchVerifyClaims',
        claims: claims,
        contentContext: contentContext
      }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  }

  /**
   * Local fallback analysis when API is unavailable
   */
  async localClaimAnalysis(claim) {
    const cached = this.getCachedResult(claim);
    if (cached) {
      return cached;
    }

    // Simple local sentiment analysis as fallback
    const analysis = this.basicLocalAnalysis(claim);
    
    const result = {
      claim,
      verified: analysis.verification,
      confidence: analysis.confidence,
      sources: [],
      supportingEvidence: [],
      contradictingEvidence: [],
      factCheckResults: [],
      summary: analysis.summary,
      localAnalysis: true, // Mark as local analysis
      timestamp: new Date().toISOString()
    };

    this.cacheResult(claim, result);
    return result;
  }

  /**
   * Basic local analysis as fallback
   */
  basicLocalAnalysis(claim) {
    const claimLower = claim.toLowerCase();
    
    // Common misinformation patterns (simplified)
    const falsePatterns = [
      'cure for cancer', 'government conspiracy', 'hidden truth',
      'they don\'t want you to know', 'miracle drug', 'instant weight loss',
      'one weird trick', 'doctors hate this'
    ];
    
    const truePatterns = [
      'studies show', 'research indicates', 'according to experts',
      'peer-reviewed', 'clinical trial', 'scientific evidence'
    ];
    
    const falseCount = falsePatterns.filter(pattern => claimLower.includes(pattern)).length;
    const trueCount = truePatterns.filter(pattern => claimLower.includes(pattern)).length;
    
    let verification = 'unverified';
    let confidence = 50;
    let summary = 'Unable to verify claim. Requires external fact-checking.';
    
    if (falseCount > trueCount) {
      verification = 'likely_false';
      confidence = 30;
      summary = 'Claim contains patterns commonly associated with misinformation.';
    } else if (trueCount > falseCount) {
      verification = 'likely_true';
      confidence = 70;
      summary = 'Claim contains patterns commonly associated with verified information.';
    }
    
    return {
      verification,
      confidence,
      summary
    };
  }

  /**
   * Extract claims from content for analysis
   */
  extractClaimsFromContent(content, maxClaims = 5) {
    // Simple claim extraction - you can enhance this
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
    
    const claims = sentences
      .slice(0, maxClaims * 2) // Take more than needed for filtering
      .map(sentence => sentence.trim())
      .filter(sentence => this.isPotentialClaim(sentence));
    
    return claims.slice(0, maxClaims);
  }

  /**
   * Determine if a sentence could be a factual claim
   */
  isPotentialClaim(sentence) {
    const lower = sentence.toLowerCase();
    
    // Common claim indicators
    const claimIndicators = [
      'is', 'are', 'was', 'were', 'has', 'have', 'had',
      'can', 'will', 'would', 'could', 'should',
      'causes', 'prevents', 'increases', 'decreases'
    ];
    
    const hasIndicator = claimIndicators.some(indicator => 
      lower.includes(` ${indicator} `)
    );
    
    const isQuestion = lower.trim().endsWith('?');
    const isShort = sentence.split(' ').length < 4;
    const isLong = sentence.split(' ').length > 50;
    
    return hasIndicator && !isQuestion && !isShort && !isLong;
  }

  /**
   * Cache management
   */
  getCachedResult(claim) {
    const cached = this.cache.get(claim);
    if (cached && Date.now() - cached.timestamp < (30 * 60 * 1000)) { // 30 minutes
      return cached.data;
    }
    return null;
  }

  cacheResult(claim, result) {
    this.cache.set(claim, {
      data: result,
      timestamp: Date.now()
    });
    
    // Limit cache size
    if (this.cache.size > 100) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
  }

  getErrorResult(claim, error) {
    return {
      claim,
      verified: 'error',
      confidence: 0,
      sources: [],
      supportingEvidence: [],
      contradictingEvidence: [],
      factCheckResults: [],
      summary: `Unable to verify due to error: ${error.message}`,
      timestamp: new Date().toISOString(),
      error: error.message
    };
  }

  /**
   * Public API Methods
   */
  clearCache() {
    this.cache.clear();
  }

  getSearchHistory() {
    return [...this.searchHistory];
  }

  getCacheStats() {
    return {
      size: this.cache.size,
      hitRate: this.calculateHitRate()
    };
  }

  calculateHitRate() {
    return this.cache.size > 0 ? Math.min(this.cache.size / 100, 1) : 0;
  }
}

// Initialize search engine instance
const searchEngine = new SearchEngine();