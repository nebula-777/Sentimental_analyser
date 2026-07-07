// ============================================ */
// MAIN JAVASCRIPT - Restaurant Review Analyzer */
// ============================================ */

// ---------- WAIT FOR DOM TO LOAD ----------
document.addEventListener('DOMContentLoaded', function() {
    
    // ---------- SMOOTH SCROLL ----------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ---------- ANIMATE ELEMENTS ON SCROLL ----------
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements with animation class
    document.querySelectorAll('.result-card, .stat-box, .analyzer-card').forEach(function(el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'all 0.6s ease-out';
        observer.observe(el);
    });

    // ---------- AUTO-RESIZE TEXTAREA ----------
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(function(textarea) {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });
    });

    // ---------- CHARACTER COUNTER ----------
    const reviewInput = document.querySelector('textarea[name="review"]');
    if (reviewInput) {
        const counter = document.createElement('div');
        counter.style.cssText = 'text-align:right; font-size:12px; color:#64748b; margin-top:5px;';
        counter.innerHTML = '<span id="charCount">0</span> characters';
        reviewInput.parentNode.insertBefore(counter, reviewInput.nextSibling);
        
        reviewInput.addEventListener('input', function() {
            document.getElementById('charCount').textContent = this.value.length;
        });
    }

    // ---------- SAMPLE REVIEW BUTTONS ----------
    window.setSample = function(type) {
        const textarea = document.querySelector('textarea[name="review"]');
        if (!textarea) return;
        
        const samples = {
            positive: "The food was absolutely delicious! The pasta was perfectly cooked and the service was excellent. Will definitely come back again!",
            negative: "Terrible experience! Waited 45 minutes for cold food. The waiter was rude and the place was dirty. Very disappointed.",
            neutral: "The restaurant has decent food. Service was okay. Prices are average. Nothing special but not bad either."
        };
        
        textarea.value = samples[type] || '';
        textarea.dispatchEvent(new Event('input'));
        
        // Highlight the selected button
        document.querySelectorAll('.sample-btn').forEach(function(btn) {
            btn.style.background = 'rgba(255,255,255,0.06)';
            btn.style.borderColor = 'rgba(255,255,255,0.1)';
        });
        event.target.style.background = 'rgba(168,85,247,0.25)';
        event.target.style.borderColor = '#a855f7';
    };

    // ---------- COPY RESULTS ----------
    window.copyResults = function() {
        const resultText = document.querySelector('.review-text p');
        if (resultText) {
            navigator.clipboard.writeText(resultText.textContent).then(function() {
                showToast('✅ Results copied to clipboard!');
            }).catch(function() {
                // Fallback
                const range = document.createRange();
                range.selectNode(resultText);
                window.getSelection().removeAllRanges();
                window.getSelection().addRange(range);
                document.execCommand('copy');
                showToast('✅ Results copied to clipboard!');
            });
        }
    };

    // ---------- DOWNLOAD REPORT ----------
    window.downloadReport = function() {
        const sentiment = document.querySelector('.sentiment-text h2');
        const review = document.querySelector('.review-text p');
        const scores = document.querySelectorAll('.score-bar');
        
        if (!sentiment || !review) return;
        
        let report = 'RESTAURANT REVIEW SENTIMENT REPORT\n';
        report += '====================================\n\n';
        report += 'Sentiment: ' + sentiment.textContent.trim() + '\n';
        report += 'Review: "' + review.textContent.trim() + '"\n\n';
        report += 'Score Breakdown:\n';
        
        scores.forEach(function(bar) {
            const parts = bar.textContent.trim().split(/\s+/);
            if (parts.length >= 2) {
                report += '  ' + parts[0] + ': ' + parts[parts.length - 1] + '\n';
            }
        });
        
        report += '\nGenerated: ' + new Date().toLocaleString();
        
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sentiment_report_' + Date.now() + '.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showToast('📄 Report downloaded!');
    };

    // ---------- TOAST NOTIFICATION ----------
    function showToast(message) {
        const existing = document.querySelector('.toast-notification');
        if (existing) existing.remove();
        
        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(15, 23, 42, 0.95);
            color: white;
            padding: 12px 24px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 500;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            border: 1px solid rgba(255,255,255,0.1);
            z-index: 9999;
            animation: fadeInUp 0.4s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(function() {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(20px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(function() {
                toast.remove();
            }, 300);
        }, 3000);
    }

    // ---------- KEYBOARD SHORTCUTS ----------
    document.addEventListener('keydown', function(e) {
        // Ctrl+Enter to submit
        if (e.ctrlKey && e.key === 'Enter') {
            const form = document.querySelector('form');
            if (form) {
                form.submit();
            }
        }
    });

    // ---------- FORM SUBMIT LOADING STATE ----------
    const forms = document.querySelectorAll('form');
    forms.forEach(function(form) {
        form.addEventListener('submit', function() {
            const btn = this.querySelector('.analyze-btn');
            if (btn) {
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
                btn.disabled = true;
            }
        });
    });

    // ---------- CONSOLE WELCOME ----------
    console.log('%c🍽️ Restaurant Review Sentiment Analyzer', 'font-size:20px; font-weight:bold; color:#a855f7;');
    console.log('%cPowered by AI - VADER + TextBlob', 'font-size:12px; color:#94a3b8;');
});