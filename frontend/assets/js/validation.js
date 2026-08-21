(function () {
  const root = window.RSApp || (window.RSApp = {});

  function setFieldError(form, name, message) {
    const field = form.querySelector(`[name="${name}"]`);
    const error = form.querySelector(`[data-error-for="${name}"]`);
    if (field) {
      field.classList.toggle('invalid', Boolean(message));
    }
    if (error) {
      error.textContent = message || '';
    }
  }

  function clearErrors(form) {
    form.querySelectorAll('.field-error').forEach((node) => {
      node.textContent = '';
    });
    form.querySelectorAll('input, select, textarea').forEach((field) => field.classList.remove('invalid'));
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '');
  }

  function validateLoginForm(form) {
    clearErrors(form);
    const values = Object.fromEntries(new FormData(form).entries());
    const errors = {};
    if (!values.email || !isEmail(values.email)) errors.email = 'Please enter a valid email address.';
    if (!values.password) errors.password = 'Password is required.';
    Object.entries(errors).forEach(([name, message]) => setFieldError(form, name, message));
    return Object.keys(errors).length === 0;
  }

  function validateAdmissionForm(form) {
    clearErrors(form);
    const values = Object.fromEntries(new FormData(form).entries());
    const errors = {};
    if (!values.firstName) errors.firstName = 'First name is required.';
    if (!values.lastName) errors.lastName = 'Last name is required.';
    if (!values.email || !isEmail(values.email)) errors.email = 'Valid email is required.';
    if (!values.phone || values.phone.length < 10) errors.phone = 'Phone number should be at least 10 digits.';
    Object.entries(errors).forEach(([name, message]) => setFieldError(form, name, message));
    return Object.keys(errors).length === 0;
  }

  function validateContactForm(form) {
    clearErrors(form);
    const values = Object.fromEntries(new FormData(form).entries());
    const errors = {};
    if (!values.name) errors.name = 'Name is required.';
    if (!values.email || !isEmail(values.email)) errors.email = 'Valid email is required.';
    if (!values.message || values.message.length < 8) errors.message = 'Please share a brief message.';
    Object.entries(errors).forEach(([name, message]) => setFieldError(form, name, message));
    return Object.keys(errors).length === 0;
  }

  root.validation = {
    clearErrors,
    setFieldError,
    validateLoginForm,
    validateAdmissionForm,
    validateContactForm,
  };
})();
