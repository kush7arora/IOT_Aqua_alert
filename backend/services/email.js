// Email Notification Service using Nodemailer
const nodemailer = require('nodemailer');

let consecutiveUnsafeCount = 0;
const UNSAFE_THRESHOLD = 10;
let lastEmailSent = 0;
const EMAIL_COOLDOWN = 30 * 60 * 1000; // 30 minutes cooldown

// Recipient email - can be updated at runtime via API
let recipientEmail = process.env.EMAIL_TO || 'kusharora2004@gmail.com';

function setRecipientEmail(email) {
  recipientEmail = email;
  console.log(`[Email] Recipient updated: ${email}`);
}

function getRecipientEmail() {
  return recipientEmail;
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'kusharora.1203@gmail.com',
    pass: process.env.EMAIL_PASS || 'nhnxcyiysxsbqwpd',
  },
});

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

    try {
      const info = await transporter.sendMail({
        from: `"AquaAlert System" <${process.env.EMAIL_USER || 'kusharora.1203@gmail.com'}>`, // sender address
        to: recipientEmail, // list of receivers
        subject: "AquaAlert Water Quality Warning", // Subject line
        text: `Water quality index has remained below safe limits (WQI < 50) for ${consecutiveUnsafeCount} consecutive readings. Current WQI: ${wqiScore.toFixed(1)}. Possible contamination detected. Recommended actions: Check filtration system, inspect tank, review sensor calibration.`,
        html: `<b>Water Quality Alert!</b><br/>Water quality index has remained below safe limits (<b>WQI < 50</b>) for ${consecutiveUnsafeCount} consecutive readings.<br/><b>Current WQI:</b> ${wqiScore.toFixed(1)}<br/><br/>Possible contamination detected. Recommended actions: Check filtration system, inspect tank, review sensor calibration.`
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
    configured: true,
    cooldownRemaining: Math.max(0, EMAIL_COOLDOWN - (Date.now() - lastEmailSent)),
  };
}

module.exports = { checkAndSendAlert, getEmailStatus, setRecipientEmail, getRecipientEmail };
