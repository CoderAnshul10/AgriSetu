/**
 * AgriSetu - Main JavaScript
 * Client-side functionality for the farmer-buyer marketplace
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initNavbar();
    initFlashMessages();
    initDropdowns();
    initFAQ();
    initQuantityInputs();
    initFormValidation();
    initMobileFilters();
    initPasswordToggle();
});

/**
 * Navbar functionality - Mobile toggle and scroll effects
 */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const toggle = document.querySelector('.navbar-toggle');
    const menu = document.querySelector('.navbar-menu');
    
    // Mobile menu toggle
    if (toggle && menu) {
        toggle.addEventListener('click', () => {
            menu.classList.toggle('active');
            toggle.classList.toggle('active');
            document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!toggle.contains(e.target) && !menu.contains(e.target)) {
                menu.classList.remove('active');
                toggle.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
        
        // Close menu on nav link click
        menu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                menu.classList.remove('active');
                toggle.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }
    
    // Scroll effect for navbar
    if (navbar) {
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            
            if (currentScroll > 50) {
                navbar.style.boxShadow = 'var(--shadow-md)';
            } else {
                navbar.style.boxShadow = 'none';
            }
            
            lastScroll = currentScroll;
        });
    }
}

/**
 * Flash messages - Auto-dismiss and close button
 */
function initFlashMessages() {
    const flashMessages = document.querySelectorAll('.flash-message');
    
    flashMessages.forEach(message => {
        // Close button functionality
        const closeBtn = message.querySelector('.flash-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                dismissFlash(message);
            });
        }
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
            dismissFlash(message);
        }, 5000);
    });
    
    function dismissFlash(element) {
        element.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            element.remove();
        }, 300);
    }
}

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

/**
 * Dropdown menus
 */
function initDropdowns() {
    const dropdowns = document.querySelectorAll('.user-dropdown');
    
    dropdowns.forEach(dropdown => {
        const toggle = dropdown.querySelector('.user-dropdown-toggle');
        const menu = dropdown.querySelector('.dropdown-menu');
        
        if (toggle && menu) {
            // For touch devices
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = menu.style.opacity === '1';
                
                // Close all other dropdowns
                document.querySelectorAll('.dropdown-menu').forEach(m => {
                    if (m !== menu) {
                        m.style.opacity = '0';
                        m.style.visibility = 'hidden';
                    }
                });
                
                menu.style.opacity = isOpen ? '0' : '1';
                menu.style.visibility = isOpen ? 'hidden' : 'visible';
                menu.style.transform = isOpen ? 'translateY(-10px)' : 'translateY(0)';
            });
        }
    });
    
    // Close dropdowns on outside click
    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.style.opacity = '0';
            menu.style.visibility = 'hidden';
            menu.style.transform = 'translateY(-10px)';
        });
    });
}

/**
 * FAQ accordion
 */
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Close all other items
                faqItems.forEach(i => i.classList.remove('active'));
                
                // Toggle current item
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });
}

/**
 * Quantity input controls for order forms
 */
function initQuantityInputs() {
    const quantityWrappers = document.querySelectorAll('.quantity-input-wrapper');
    
    quantityWrappers.forEach(wrapper => {
        const minusBtn = wrapper.querySelector('.qty-btn:first-child');
        const plusBtn = wrapper.querySelector('.qty-btn:last-child');
        const input = wrapper.querySelector('.qty-input');
        
        if (minusBtn && plusBtn && input) {
            const min = parseFloat(input.getAttribute('min')) || 1;
            const max = parseFloat(input.getAttribute('max')) || Infinity;
            const step = parseFloat(input.getAttribute('step')) || 1;
            
            minusBtn.addEventListener('click', () => {
                let value = parseFloat(input.value) || min;
                value = Math.max(min, value - step);
                input.value = value.toFixed(step < 1 ? 1 : 0);
                input.dispatchEvent(new Event('change'));
            });
            
            plusBtn.addEventListener('click', () => {
                let value = parseFloat(input.value) || min;
                value = Math.min(max, value + step);
                input.value = value.toFixed(step < 1 ? 1 : 0);
                input.dispatchEvent(new Event('change'));
            });
            
            input.addEventListener('change', () => {
                updateOrderTotal();
            });
        }
    });
}

/**
 * Update order total calculation
 */
function updateOrderTotal() {
    const quantityInput = document.querySelector('.qty-input');
    const priceElement = document.querySelector('[data-price]');
    
    if (quantityInput && priceElement) {
        const quantity = parseFloat(quantityInput.value) || 0;
        const price = parseFloat(priceElement.dataset.price) || 0;
        const total = quantity * price;
        
        // Update all total displays
        document.querySelectorAll('.calculated-total').forEach(el => {
            el.textContent = formatCurrency(total);
        });
        
        // Update subtotal displays
        document.querySelectorAll('.calculated-subtotal').forEach(el => {
            el.textContent = formatCurrency(total);
        });
    }
}

/**
 * Format currency in INR
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

/**
 * Form validation
 */
function initFormValidation() {
    const forms = document.querySelectorAll('form[data-validate]');
    
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            let isValid = true;
            
            // Clear previous errors
            form.querySelectorAll('.form-error').forEach(el => el.remove());
            form.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(el => {
                el.classList.remove('error');
            });
            
            // Validate required fields
            form.querySelectorAll('[required]').forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    showFieldError(field, 'This field is required');
                }
            });
            
            // Validate email fields
            form.querySelectorAll('[type="email"]').forEach(field => {
                if (field.value && !isValidEmail(field.value)) {
                    isValid = false;
                    showFieldError(field, 'Please enter a valid email address');
                }
            });
            
            // Validate password match
            const password = form.querySelector('[name="password"]');
            const confirmPassword = form.querySelector('[name="confirmPassword"]');
            if (password && confirmPassword && password.value !== confirmPassword.value) {
                isValid = false;
                showFieldError(confirmPassword, 'Passwords do not match');
            }
            
            // Validate minimum password length
            if (password && password.value && password.value.length < 6) {
                isValid = false;
                showFieldError(password, 'Password must be at least 6 characters');
            }
            
            // Validate phone number
            const phone = form.querySelector('[name="phone"]');
            if (phone && phone.value && !isValidPhone(phone.value)) {
                isValid = false;
                showFieldError(phone, 'Please enter a valid 10-digit phone number');
            }
            
            if (!isValid) {
                e.preventDefault();
            }
        });
    });
    
    function showFieldError(field, message) {
        field.classList.add('error');
        const error = document.createElement('span');
        error.className = 'form-error';
        error.textContent = message;
        error.style.cssText = 'display: block; color: var(--color-error); font-size: 0.75rem; margin-top: 0.25rem;';
        field.parentNode.appendChild(error);
    }
    
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    
    function isValidPhone(phone) {
        return /^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''));
    }
}

/**
 * Mobile filters toggle
 */
function initMobileFilters() {
    const filterToggle = document.querySelector('.mobile-filter-toggle');
    const filtersBar = document.querySelector('.filters-bar');
    
    if (filterToggle && filtersBar) {
        filterToggle.addEventListener('click', () => {
            filtersBar.classList.toggle('filters-open');
            filterToggle.textContent = filtersBar.classList.contains('filters-open') ? '✕ Hide Filters' : '⚙️ Filters';
        });
    }
}

/**
 * Password visibility toggle
 */
function initPasswordToggle() {
    const toggles = document.querySelectorAll('.password-toggle');
    
    toggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const input = toggle.parentNode.querySelector('input');
            if (input) {
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                toggle.textContent = isPassword ? '🙈' : '👁️';
            }
        });
    });
}

/**
 * Confirm actions (delete, etc.)
 */
function confirmAction(message) {
    return confirm(message || 'Are you sure you want to continue?');
}

/**
 * Format date to readable format
 */
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
}

/**
 * Debounce function for search inputs
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Smooth scroll to element
 */
function scrollToElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/**
 * Add loading state to button
 */
function setButtonLoading(button, isLoading) {
    if (isLoading) {
        button.dataset.originalText = button.textContent;
        button.textContent = 'Loading...';
        button.disabled = true;
        button.style.opacity = '0.7';
    } else {
        button.textContent = button.dataset.originalText;
        button.disabled = false;
        button.style.opacity = '1';
    }
}

/**
 * Copy text to clipboard
 */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('Failed to copy:', err);
        return false;
    }
}

/**
 * Format number with commas (Indian format)
 */
function formatNumber(num) {
    return num.toLocaleString('en-IN');
}

/**
 * Calculate percentage difference
 */
function calculatePercentDiff(original, current) {
    if (original === 0) return 0;
    return ((current - original) / original * 100).toFixed(1);
}

// Export functions for use in other scripts
window.AgriSetu = {
    confirmAction,
    formatDate,
    formatCurrency,
    formatNumber,
    debounce,
    scrollToElement,
    setButtonLoading,
    copyToClipboard,
    calculatePercentDiff,
    updateOrderTotal
};
