require('dotenv').config();
const { sendEmail, verifyConnection } = require('./config/email');

async function testEmail() {
  console.log('🧪 Testing Email Configuration...\n');

  // Test 1: Verify SMTP connection
  console.log('1. Testing SMTP connection...');
  const isConnected = await verifyConnection();
  
  if (!isConnected) {
    console.log('❌ SMTP connection failed. Check your email credentials.');
    return;
  }

  // Test 2: Send test email
  console.log('\n2. Sending test email...');
  try {
    const result = await sendEmail({
      to: process.env.SMTP_USER, // Send to yourself for testing
      subject: 'Test Email - PMS System',
      html: `
        <h2>Email Configuration Test</h2>
        <p>This is a test email to verify your nodemailer setup is working correctly.</p>
        <p><strong>Configuration:</strong></p>
        <ul>
          <li>SMTP Host: ${process.env.SMTP_HOST}</li>
          <li>SMTP Port: ${process.env.SMTP_PORT}</li>
          <li>From Email: ${process.env.EMAIL_FROM}</li>
        </ul>
        <p>If you received this email, your configuration is working! 🎉</p>
      `
    });

    console.log('✅ Test email sent successfully!');
    console.log('📧 Check your inbox:', process.env.SMTP_USER);
    
  } catch (error) {
    console.log('❌ Failed to send test email:', error.message);
  }
}

testEmail();