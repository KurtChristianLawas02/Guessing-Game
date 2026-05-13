import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

let transporter = null;

export const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_FROM);

const getTransporter = () => {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 465,
      secure: String(process.env.SMTP_SECURE || 'true') !== 'false',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }
  return transporter;
};

export const sendVerificationEmail = async (email, token, userName) => {
  const transport = getTransporter();
  if (!transport) {
    console.warn('[email] SMTP not configured; skipping verification email');
    return;
  }

  const verificationLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${token}`;

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Email Verification - Gaming Platform',
    html: `
      <h2>Welcome, ${userName}!</h2>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${verificationLink}" style="background-color: #8B5CF6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Verify Email
      </a>
      <p>Link expires in 24 hours.</p>
    `,
  };

  return transport.sendMail(mailOptions);
};

export const sendPasswordResetEmail = async (email, token, userName) => {
  const transport = getTransporter();
  if (!transport) {
    console.warn('[email] SMTP not configured; skipping password reset email');
    return;
  }

  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Password Reset Request - Gaming Platform',
    html: `
      <h2>Password Reset</h2>
      <p>Hi ${userName},</p>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}" style="background-color: #8B5CF6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Reset Password
      </a>
      <p>Link expires in 1 hour. If you didn't request this, please ignore this email.</p>
    `,
  };

  return transport.sendMail(mailOptions);
};

export const sendWelcomeEmail = async (email, userName) => {
  const transport = getTransporter();
  if (!transport) {
    console.warn('[email] SMTP not configured; skipping welcome email');
    return;
  }

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Welcome to Gaming Platform!',
    html: `
      <h2>Welcome, ${userName}!</h2>
      <p>Thank you for joining our gaming platform.</p>
      <p>Get started by:</p>
      <ul>
        <li>Verifying your email</li>
        <li>Setting up your wallet</li>
        <li>Making your first deposit</li>
        <li>Playing your favorite games</li>
      </ul>
      <p>If you have any questions, feel free to contact our support team.</p>
    `,
  };

  return transport.sendMail(mailOptions);
};

export const sendTransactionNotification = async (email, userName, transactionType, amount) => {
  const transport = getTransporter();
  if (!transport) {
    console.warn('[email] SMTP not configured; skipping transaction email');
    return;
  }

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: `Transaction Notification - ${transactionType}`,
    html: `
      <h2>Transaction Update</h2>
      <p>Hi ${userName},</p>
      <p><strong>${transactionType}</strong>: ${amount} PHP</p>
      <p>Your transaction has been processed.</p>
    `,
  };

  return transport.sendMail(mailOptions);
};

export const sendWithdrawalApprovalEmail = async (email, userName, amount) => {
  const transport = getTransporter();
  if (!transport) {
    console.warn('[email] SMTP not configured; skipping withdrawal email');
    return;
  }

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Withdrawal Request Approved',
    html: `
      <h2>Withdrawal Approved</h2>
      <p>Hi ${userName},</p>
      <p>Your withdrawal request for <strong>${amount} PHP</strong> has been approved.</p>
      <p>The funds will be transferred to your registered bank account within 24-48 hours.</p>
    `,
  };

  return transport.sendMail(mailOptions);
};

export const sendAccountSuspensionEmail = async (email, userName, reason) => {
  const transport = getTransporter();
  if (!transport) {
    console.warn('[email] SMTP not configured; skipping suspension email');
    return;
  }

  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Account Suspension Notice',
    html: `
      <h2>Account Suspension</h2>
      <p>Hi ${userName},</p>
      <p>Your account has been suspended for the following reason:</p>
      <p><strong>${reason}</strong></p>
      <p>If you believe this is a mistake, please contact our support team.</p>
    `,
  };

  return transport.sendMail(mailOptions);
};
