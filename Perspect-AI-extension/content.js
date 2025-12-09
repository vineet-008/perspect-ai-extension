// content.js - Only collects data, no on-page display
(function() {
    if (window.truthAnalyzerInitialized) return;
    window.truthAnalyzerInitialized = true;

    class DataCollector {
        constructor() {
            this.isAnalyzing = false;
        }

        async analyzePageContent() {
            if (this.isAnalyzing) return;
            
            this.isAnalyzing = true;

            try {
                const content = this.extractContent();
                const url = window.location.href;
                
                const pageMetadata = {
                    title: document.title,
                    url: url,
                    images: this.collectImageData(),
                    hasVideo: !!document.querySelector('video'),
                    hasSocialMedia: this.detectSocialMediaElements(),
                    pageType: this.detectPageType(),
                    timestamp: new Date().toISOString()
                };

                // Send to background for analysis
                chrome.runtime.sendMessage({
                    action: 'analyzeContent',
                    content: content,
                    url: url,
                    metadata: pageMetadata
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.log('Analysis request failed:', chrome.runtime.lastError);
                    }
                    this.isAnalyzing = false;
                });

            } catch (error) {
                console.error('Analysis failed:', error);
                this.isAnalyzing = false;
            }
        }

        collectImageData() {
            const images = Array.from(document.images);
            return images.slice(0, 5).map(img => ({
                src: img.src,
                alt: img.alt,
                width: img.naturalWidth,
                height: img.naturalHeight
            }));
        }

        detectSocialMediaElements() {
            const socialSelectors = [
                '[class*="facebook"]',
                '[class*="twitter"]', 
                '[class*="instagram"]',
                '[class*="tiktok"]'
            ];
            return socialSelectors.some(selector => document.querySelector(selector));
        }

        detectPageType() {
            const url = window.location.href;
            if (url.includes('news') || url.includes('article')) return 'news';
            if (url.includes('blog')) return 'blog';
            if (url.includes('social') || url.includes('twitter') || url.includes('facebook')) return 'social';
            return 'general';
        }

        extractContent() {
            try {
                const unwantedSelectors = ['script', 'style', 'nav', 'header', 'footer', 'aside', '.ad'];
                unwantedSelectors.forEach(selector => {
                    document.querySelectorAll(selector).forEach(el => el.remove());
                });

                const mainContent = document.querySelector('main') || 
                                  document.querySelector('article') ||
                                  document.querySelector('[role="main"]') ||
                                  document.body;

                return mainContent.textContent
                    .replace(/\s+/g, ' ')
                    .trim()
                    .substring(0, 3000);
            } catch (error) {
                return document.body.textContent.substring(0, 1500);
            }
        }
    }

    // Initialize the data collector
    const dataCollector = new DataCollector();

    // Message listener - only respond to analyzePage, no display on page
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'analyzePage') {
            dataCollector.analyzePageContent();
            // Send immediate response
            sendResponse({ status: 'analysis_started' });
        }
        return true;
    });

    // Auto-analyze for news sites (silent - no UI)
    if (window.location.href.match(/(news|blog|articles|reddit|twitter|facebook)\./)) {
        setTimeout(() => {
            dataCollector.analyzePageContent();
        }, 3000);
    }

})();
// --- Add this to content.js ---

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'EXTENSION_BROADCAST') {
        // Forward the message from the extension background to the React App
        window.postMessage({ 
            type: 'TRUTHGUARD_EXTENSION_ANALYSIS', 
            payload: request.payload 
        }, "*");
    }
}); 