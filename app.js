document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Mobile Navigation Menu Toggle
  // ==========================================
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-menu a');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when links are clicked (useful for single-page anchors)
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ==========================================
  // 2. Dynamic Speech Bubble Text Rotation
  // ==========================================
  const bubbleText = document.querySelector('.speech-bubble-text');
  const phrases = [
    'Cash Only!',
    'Open Sat/Sun',
    'We Sell Out!',
    'Smoked Daily!',
    'Hot Tamales!',
    'Order early!'
  ];
  let currentPhraseIndex = 0;

  if (bubbleText) {
    setInterval(() => {
      // Fade out
      bubbleText.style.opacity = '0';
      
      setTimeout(() => {
        currentPhraseIndex = (currentPhraseIndex + 1) % phrases.length;
        bubbleText.textContent = phrases[currentPhraseIndex];
        // Fade in
        bubbleText.style.opacity = '1';
      }, 300); // matches transition time
    }, 4000);
  }

  // ==========================================
  // 3. Menu Category Filter Switcher
  // ==========================================
  const tabBtns = document.querySelectorAll('.menu-tab-btn');
  const menuGrid = document.getElementById('menu-grid');
  const menuCards = document.querySelectorAll('.menu-card');

  if (tabBtns.length && menuGrid) {
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filterValue = btn.getAttribute('data-filter');

        // Update active class on tab buttons
        tabBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        // Apply grid fade animation
        menuGrid.style.opacity = '0.3';

        setTimeout(() => {
          menuCards.forEach(card => {
            const category = card.getAttribute('data-category');
            if (filterValue === 'all' || category === filterValue) {
              card.classList.remove('hidden');
            } else {
              card.classList.add('hidden');
            }
          });
          
          menuGrid.style.opacity = '1';
        }, 150);
      });
    });
  }

  // ==========================================
  // 4. Catering Form Validation & Synchronization
  // ==========================================
  const form = document.getElementById('catering-form');
  const successModal = document.getElementById('success-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const submitBtn = document.getElementById('submit-btn');

  // Synchronize visual and ARIA states for assistive technologies
  const syncAriaInvalid = (input) => {
    const isValid = input.checkValidity();
    if (!isValid) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  };

  if (form) {
    const requiredInputs = form.querySelectorAll('input[required], textarea[required], select[required]');

    // Validate email format manually for user-invalid state fallback triggers if needed
    // Otherwise browser native validation coordinates the checks.
    
    // Check validation on field blur
    form.addEventListener('blur', (e) => {
      if (e.target.required) {
        syncAriaInvalid(e.target);
      }
    }, true); // Capture phase to catch blur events

    // Clean up error state immediately when user fixes the input
    form.addEventListener('input', (e) => {
      if (e.target.required && e.target.checkValidity()) {
        e.target.removeAttribute('aria-invalid');
      }
    });

    // Validate dropdown selections
    form.addEventListener('change', (e) => {
      if (e.target.required && e.target.checkValidity()) {
        e.target.removeAttribute('aria-invalid');
      }
    });

    // Form submission
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Honey-pot spam check: if website_check input is filled, ignore submission
      const honeypot = document.getElementById('website_check');
      if (honeypot && honeypot.value !== '') {
        console.warn('Spam submission detected.');
        form.reset();
        return;
      }

      // Check form validity
      if (!form.checkValidity()) {
        // Sync ARIA state on all fields
        requiredInputs.forEach(syncAriaInvalid);

        // Focus the first invalid element to assist keyboards
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      // Valid Form Submission Sequence:
      // 1. Disable submit button to prevent duplicate submissions
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending Request...';

      // 2. Simulate AJAX dispatch
      setTimeout(() => {
        // 3. Reset form states
        form.reset();
        requiredInputs.forEach(input => {
          input.removeAttribute('aria-invalid');
        });

        // 4. Open success modal dialog
        if (successModal) {
          successModal.classList.add('open');
          // Shift keyboard focus to modal close button to assist screen readers
          closeModalBtn.focus();
        }

        // 5. Restore submit button status
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Catering Request';
      }, 1500);
    });
  }

  // ==========================================
  // 5. Accessible Modal Dialog Control
  // ==========================================
  const closeModal = () => {
    if (successModal) {
      successModal.classList.remove('open');
      // Return focus to form submit button
      if (submitBtn) {
        submitBtn.focus();
      }
    }
  };

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeModal);
  }

  // Close modal when clicking backdrop outside content
  if (successModal) {
    successModal.addEventListener('click', (e) => {
      if (e.target === successModal) {
        closeModal();
      }
    });
  }

  // Close modal on 'Esc' keypress
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && successModal && successModal.classList.contains('open')) {
      closeModal();
    }
  });

  // ==========================================
  // 6. Section Reveal Animations
  // ==========================================
  const animElements = document.querySelectorAll('section, .alert-item');
  
  if (animElements.length) {
    // Add scroll animation reveal trigger classes
    animElements.forEach(el => {
      el.classList.add('reveal-on-scroll');
    });

    const revealCallback = (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Once animation is shown, stop tracking this element
          observer.unobserve(entry.target);
        }
      });
    };

    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(revealCallback, options);
      animElements.forEach(el => {
        observer.observe(el);
      });
    } else {
      // Fallback: immediately show all items for older browsers
      animElements.forEach(el => {
        el.classList.add('revealed');
      });
    }
  }

});
