const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  // Email validation
  if (!email) {
    errors.email = 'Please enter your email.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email.';
  }

  // Password validation
  if (!password) {
    errors.password = 'Please enter your password.';
  } else if (password.length < 7 || password.length > 15) {
    errors.password = 'Please enter a valid password.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  next();
};

const validateForgotPassword = (req, res, next) => {
  const { email } = req.body;
  const errors = {};

  // Email validation
  if (!email) {
    errors.email = 'Please enter your email.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  next();
};

module.exports = { validateLogin, validateForgotPassword };