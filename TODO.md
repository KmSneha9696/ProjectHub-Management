# Reset Password Implementation Plan

## Backend Changes

- [x] Update user model to include reset token fields (resetPasswordToken, resetPasswordExpires)
- [x] Modify forgotPassword controller to generate secure reset token and store in database
- [x] Add resetPassword controller to validate token and update password
- [x] Update auth routes to include reset password endpoint

## Frontend Changes

- [x] Create reset password page (/auth/reset-password/[token])
- [x] Update API file to include resetPassword endpoint
- [x] Update ProtectedRoute component to allow access to reset password page
- [x] Update forgot password page to show success message with link to check email

## Email Implementation

- [x] Install nodemailer dependency in backend/package.json
- [x] Create backend/config/email.js with SMTP configuration
- [x] Create backend/templates/resetPasswordEmail.html email template
- [x] Update forgotPassword controller to send actual emails
- [x] Add email environment variables to .env file
- [x] Add error handling for email sending failures
- [x] Run npm install to install nodemailer
- [x] Test email sending functionality

## Testing

- [ ] Test forgot password flow
- [ ] Test reset password with valid token
- [ ] Test reset password with expired/invalid token
- [ ] Test password validation (7-15 characters)
