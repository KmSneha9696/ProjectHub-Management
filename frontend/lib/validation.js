// Validation utilities for forms
export const validateEmail = (email) => {
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 7 && password.length <= 15;
};

export const validateRequired = (value) => {
  return value && value.toString().trim().length > 0;
};

export const validateDropdown = (value) => {
  return value && value !== '' && value !== 'select' && value !== 'Select';
};

// Form validation schemas
export const projectValidation = {
  name: (value) => validateRequired(value) || 'Project name is required',
  description: (value) => validateRequired(value) || 'Description is required',
  ownerEmail: (value) => {
    if (!validateRequired(value)) return 'Owner email is required';
    if (!validateEmail(value)) return 'Please enter a valid email address';
    return true;
  }
};

export const taskValidation = {
  title: (value) => validateRequired(value) || 'Task title is required',
  description: (value) => validateRequired(value) || 'Task description is required',
  projectId: (value) => validateDropdown(value) || 'Please select a project',
  priority: (value) => validateDropdown(value) || 'Please select a priority',
  status: (value) => validateDropdown(value) || 'Please select a status'
};

export const userValidation = {
  name: (value) => validateRequired(value) || 'Name is required',
  email: (value) => {
    if (!validateRequired(value)) return 'Email is required';
    if (!validateEmail(value)) return 'Please enter a valid email address';
    return true;
  },
  password: (value, isEdit = false) => {
    if (isEdit) return true; // Password not required for edit
    if (!validateRequired(value)) return 'Password is required';
    if (!validatePassword(value)) return 'Password must be between 7-15 characters';
    return true;
  },
  role: (value) => validateDropdown(value) || 'Please select a role'
};

export const teamValidation = {
  ...userValidation // Same as user validation
};
