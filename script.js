/**
 * The Parables of Jesus - Interactive Navigation Script
 * Features: smooth scrolling, active nav highlighting on scroll, jump-to-top button, 
 * and keyboard accessibility enhancements.
 */

(function() {
    'use strict';

    // ---------- DOM ELEMENTS ----------
    const navContainer = document.getElementById('mainNav');
    const navButtons = document.querySelectorAll('.nav-btn');
    const jumpTopButton = document.getElementById('jumpTop');
    
    // Collect all section targets from data attributes
    const sectionIds = Array.from(navButtons).map(btn => btn.getAttribute('data-target'));
    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

    // ---------- HELPER: Get the currently visible section ----------
    function getCurrentSectionId() {
        let currentId = sectionIds[0] || 'intro';
        const viewportMiddle = window.innerHeight / 3; // detection zone near top

        for (let i = sections.length - 1; i >= 0; i--) {
            const section = sections[i];
            if (!section) continue;
            const rect = section.getBoundingClientRect();
            // If the top of the section is above the detection line, it's the current one
            if (rect.top <= viewportMiddle) {
                currentId = sectionIds[i];
                break;
            }
        }
        return currentId;
    }

    // ---------- Update active class on navigation buttons ----------
    function updateActiveNav() {
        const currentId = getCurrentSectionId();
        navButtons.forEach(btn => {
            const target = btn.getAttribute('data-target');
            if (target === currentId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ---------- Smooth scroll to target section ----------
    function scrollToSection(targetId) {
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            // Offset for sticky nav height to prevent content hiding behind it
            const navHeight = navContainer ? navContainer.offsetHeight + 30 : 80;
            const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementPosition - navHeight;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }

    // ---------- EVENT: Navigation button clicks ----------
    navButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-target');
            scrollToSection(targetId);
            
            // Manually set active class immediately for responsiveness
            navButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Accessibility: move focus to the target section (if focusable)
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.setAttribute('tabindex', '-1');
                targetSection.focus({ preventScroll: true });
            }
        });
    });

    // ---------- EVENT: Jump to top button ----------
    if (jumpTopButton) {
        jumpTopButton.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        // Show/hide jump button based on scroll position
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 600) {
                jumpTopButton.style.opacity = '1';
                jumpTopButton.style.pointerEvents = 'auto';
            } else {
                jumpTopButton.style.opacity = '0';
                jumpTopButton.style.pointerEvents = 'none';
            }
        });
    }

    // ---------- EVENT: Scroll listener for active nav update (throttled) ----------
    let scrollTicking = false;
    window.addEventListener('scroll', function() {
        if (!scrollTicking) {
            window.requestAnimationFrame(function() {
                updateActiveNav();
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    });

    // ---------- Keyboard accessibility: Allow Enter/Space on nav buttons ----------
    navButtons.forEach(btn => {
        btn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.click();
            }
        });
    });

    // ---------- Initialization on page load ----------
    function initialize() {
        updateActiveNav();
        
        // Set initial state of jump button
        if (jumpTopButton) {
            if (window.pageYOffset <= 600) {
                jumpTopButton.style.opacity = '0';
                jumpTopButton.style.pointerEvents = 'none';
            }
        }

        // Handle hash in URL (e.g., index.html#lesson3)
        if (window.location.hash) {
            const hashId = window.location.hash.substring(1);
            const matchingSection = document.getElementById(hashId);
            if (matchingSection && sectionIds.includes(hashId)) {
                // Small delay to ensure DOM is fully rendered
                setTimeout(() => {
                    scrollToSection(hashId);
                }, 100);
            }
        }
    }

    // Run after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }

})();