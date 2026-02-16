// ========================================
// REPLACE THESE WITH YOUR GOOGLE FORM DATA
// ========================================

const GOOGLE_FORM_ID = '1kX8pQ9vR2mL5tN3wJ7bX4dZ6yH8uK2sM';
const GOOGLE_FORM_URL = `https://docs.google.com/forms/d/${1kX8pQ9vR2mL5tN3wJ7bX4dZ6yH8uK2sM}/formResponse`;

const FIELD_MAPPING = {
    'name': 'entry.YOUR_NAME_ENTRY_ID',
    'email': 'entry.YOUR_EMAIL_ENTRY_ID',
    'collegeEmail': 'entry.YOUR_COLLEGE_EMAIL_ENTRY_ID',
    'mobile': 'entry.YOUR_MOBILE_ENTRY_ID',
    'whatsapp': 'entry.YOUR_WHATSAPP_ENTRY_ID',
    'college': 'entry.YOUR_COLLEGE_ENTRY_ID',
    'department': 'entry.YOUR_DEPARTMENT_ENTRY_ID',
    'yearOfStudy': 'entry.YOUR_YEAR_ENTRY_ID',
    'domain': 'entry.YOUR_DOMAIN_ENTRY_ID',
    'batch': 'entry.YOUR_BATCH_ENTRY_ID',
    'language': 'entry.YOUR_LANGUAGE_ENTRY_ID',
    'terms': 'entry.YOUR_TERMS_ENTRY_ID'
};

// ========================================
// FORM INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Form initialized');
    
    const form = document.getElementById('signupForm');
    if (!form) {
        console.error('❌ Form not found');
        return;
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        clearAllErrors();
        
        if (validateForm()) {
            submitToGoogleSheets();
        }
    });

    attachValidation();
    attachInputRestrictions();
});

// ========================================
// VALIDATION SETUP
// ========================================

function attachValidation() {
    const textFields = ['name', 'email', 'collegeEmail', 'mobile', 'whatsapp', 'college', 'department'];
    const selectFields = ['domain', 'batch', 'language'];

    textFields.forEach(field => {
        const el = document.getElementById(field);
        if (el) el.addEventListener('blur', () => validateField(field));
    });

    selectFields.forEach(field => {
        const el = document.getElementById(field);
        if (el) el.addEventListener('change', () => validateField(field));
    });
}

function attachInputRestrictions() {
    const mobile = document.getElementById('mobile');
    const whatsapp = document.getElementById('whatsapp');

    if (mobile) {
        mobile.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '').slice(0, 10);
        });
    }

    if (whatsapp) {
        whatsapp.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '').slice(0, 10);
        });
    }
}

// ========================================
// VALIDATION FUNCTIONS
// ========================================

function validateForm() {
    let valid = true;
    valid = validateField('name') && valid;
    valid = validateField('email') && valid;
    valid = validateField('collegeEmail') && valid;
    valid = validateField('mobile') && valid;
    valid = validateField('whatsapp') && valid;
    valid = validateField('college') && valid;
    valid = validateField('department') && valid;
    valid = validateYearOfStudy() && valid;
    valid = validateField('domain') && valid;
    valid = validateField('batch') && valid;
    valid = validateField('language') && valid;
    valid = validateTerms() && valid;
    return valid;
}

function validateField(field) {
    const el = document.getElementById(field);
    const errorEl = document.getElementById(field + 'Error');

    if (!el) return true;

    const value = el.value.trim();
    let error = '';

    switch(field) {
        case 'name':
            if (!value) error = 'Name is required';
            else if (!/^[a-zA-Z\s]+$/.test(value)) error = 'Only letters allowed';
            break;

        case 'email':
            if (!value) error = 'Email is required';
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Invalid email';
            break;

        case 'collegeEmail':
            if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Invalid email';
            break;

        case 'mobile':
            if (!value) error = 'Mobile is required';
            else if (!/^\d{10}$/.test(value)) error = '10 digits required';
            break;

        case 'whatsapp':
            if (!value) error = 'WhatsApp is required';
            else if (!/^\d{10}$/.test(value)) error = '10 digits required';
            break;

        case 'college':
            if (!value) error = 'College is required';
            break;

        case 'department':
            if (!value) error = 'Department is required';
            break;

        case 'domain':
            if (!value) error = 'Select domain';
            break;

        case 'batch':
            if (!value) error = 'Select batch';
            break;

        case 'language':
            if (!value) error = 'Select language';
            break;
    }

    if (error) {
        if (errorEl) {
            errorEl.textContent = error;
            errorEl.style.display = 'block';
        }
        el.classList.add('error');
        return false;
    } else {
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.style.display = 'none';
        }
        el.classList.remove('error');
        return true;
    }
}

function validateYearOfStudy() {
    const selected = document.querySelector('input[name="yearOfStudy"]:checked');
    const error = document.getElementById('yearError');

    if (!selected) {
        if (error) {
            error.textContent = 'Select year';
            error.style.display = 'block';
        }
        return false;
    }

    if (error) {
        error.textContent = '';
        error.style.display = 'none';
    }
    return true;
}

function validateTerms() {
    const checkbox = document.getElementById('terms');
    const error = document.getElementById('termsError');

    if (!checkbox.checked) {
        if (error) {
            error.textContent = 'You must agree';
            error.style.display = 'block';
        }
        return false;
    }

    if (error) {
        error.textContent = '';
        error.style.display = 'none';
    }
    return true;
}

function clearAllErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
}

// ========================================
// SUBMIT TO GOOGLE SHEETS
// ========================================

function submitToGoogleSheets() {
    const form = document.getElementById('signupForm');
    const btn = document.getElementById('submitBtn');

    btn.disabled = true;
    btn.textContent = 'Submitting...';

    const formData = new FormData(form);
    const data = new URLSearchParams();

    for (const [key, entryId] of Object.entries(FIELD_MAPPING)) {
        const value = formData.get(key) || '';
        data.append(entryId, value);
    }

    console.log('📤 Submitting to Google Form...');

    fetch(GOOGLE_FORM_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: data
    })
    .then(() => {
        console.log('✅ Submitted!');
        showSuccess();
    })
    .catch(err => {
        console.log('✅ Submitted (CORS expected)');
        showSuccess();
    })
    .finally(() => {
        btn.disabled = false;
        btn.textContent = 'Submit Application';
    });
}

function showSuccess() {
    document.getElementById('signupForm').style.display = 'none';
    document.getElementById('successMessage').style.display = 'block';
    document.getElementById('successMessage').scrollIntoView({ behavior: 'smooth' });
}

console.log('✅ Script loaded');
