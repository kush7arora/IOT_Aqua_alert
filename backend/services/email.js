// Email Notification Service using EmailJS
const emailjs = require('@emailjs/nodejs');

let consecutiveUnsafeCount = 0;
const UNSAFE_THRESHOLD = 10;
let lastEmailSent = 0;
const EMAIL_COOLDOWN = 30 * 60 * 1000; // 30 minutes cooldown

// Recipient email - can be updated at runtime via API
let recipientEmail = process.env.EMAIL_TO || '';

function setRecipientEmail(email) {
  recipientEmail = email;
  console.log(`[Email] Recipient updated: ${email}`);
}

function getRecipientEmail() {
  return recipientEmail;
}

async function checkAndSendAlert(wqiScore, prisma) {
  if (wqiScore < 50) {
    consecutiveUnsafeCount++;
  } else {
    consecutiveUnsafeCount = 0;
    return null;
  }

  if (consecutiveUnsafeCount >= UNSAFE_THRESHOLD) {
    const now = Date.now();
    if (now - lastEmailSent < EMAIL_COOLDOWN) {
      return { status: 'cooldown', message: 'Email already sent recently' };
    }

    if (!recipientEmail) {
      console.log('[Email] Skipping - no recipient configured');
      return { status: 'not_configured', message: 'Recipient email not configured' };
    }

    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;

    if (!serviceId || !templateId || !publicKey) {
      console.log('[Email] Skipping - EmailJS not configured');
      return { status: 'not_configured', message: 'EmailJS keys not configured in .env' };
    }

    try {
      await emailjs.send(serviceId, templateId, {
        to_email: recipientEmail,
        subject: 'AquaAlert Water Quality Warning',
        wqi_score: wqiScore.toFixed(1),
        consecutive_count: consecutiveUnsafeCount,
        timestamp: new Date().toISOString(),
        message: `Water quality index has remained below safe limits (WQI < 50) for ${consecutiveUnsafeCount} consecutive readings. Current WQI: ${wqiScore.toFixed(1)}. Possible contamination detected. Recommended actions: Check filtration system, inspect tank, review sensor calibration.`,
      }, {
        publicKey,
        privateKey,
      });

      lastEmailSent = now;
      consecutiveUnsafeCount = 0;

      await prisma.emailLog.create({
        data: { subject: 'AquaAlert Water Quality Warning', status: 'sent' },
      });

      console.log(`[Email] Alert sent to ${recipientEmail}`);
      return { status: 'sent', message: `Alert email sent to ${recipientEmail}` };
    } catch (error) {
      console.error('[Email] Failed:', error.message || error);
      await prisma.emailLog.create({
        data: { subject: 'AquaAlert Water Quality Warning', status: `failed: ${error.message || error}` },
      });
      return { status: 'error', message: error.message || String(error) };
    }
  }

  return { status: 'monitoring', count: consecutiveUnsafeCount, threshold: UNSAFE_THRESHOLD };
}

function getEmailStatus() {
  return {
    consecutiveUnsafeCount,
    threshold: UNSAFE_THRESHOLD,
    recipientEmail,
    configured: !!(process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_TEMPLATE_ID && process.env.EMAILJS_PUBLIC_KEY),
    cooldownRemaining: Math.max(0, EMAIL_COOLDOWN - (Date.now() - lastEmailSent)),
  };
}

module.exports = { checkAndSendAlert, getEmailStatus, setRecipientEmail, getRecipientEmail };
