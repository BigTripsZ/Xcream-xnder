import nodemailer from 'nodemailer';

export interface SMTPConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  secure: boolean;
}

export interface EmailPayload {
  to: string[];
  subject: string;
  html: string;
  from: string;
}

let transporter: nodemailer.Transporter | null = null;

export async function initializeTransporter(config: SMTPConfig) {
  transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.username,
      pass: config.password,
    },
  });

  // Verify connection
  try {
    await transporter.verify();
    console.log('[EmailService] SMTP connection verified');
    return true;
  } catch (error) {
    console.error('[EmailService] SMTP verification failed:', error);
    return false;
  }
}

export async function sendEmail(email: EmailPayload): Promise<boolean> {
  if (!transporter) {
    console.error('[EmailService] Transporter not initialized');
    return false;
  }

  try {
    await transporter.sendMail({
      from: email.from,
      to: email.to.join(','),
      subject: email.subject,
      html: email.html,
    });
    return true;
  } catch (error) {
    console.error('[EmailService] Failed to send email:', error);
    return false;
  }
}

export async function sendBulkEmails(
  recipients: string[],
  subject: string,
  html: string,
  from: string,
  onProgress?: (current: number, total: number) => Promise<void>
): Promise<{ sent: number; failed: number; errors: string[] }> {
  if (!transporter) {
    console.error('[EmailService] Transporter not initialized');
    return { sent: 0, failed: recipients.length, errors: ['Transporter not initialized'] };
  }

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < recipients.length; i++) {
    const recipient = recipients[i];
    try {
      await transporter.sendMail({
        from,
        to: recipient,
        subject,
        html,
      });
      sent++;
      console.log(`[EmailService] Email ${i + 1}/${recipients.length} sent to ${recipient}`);
    } catch (error) {
      failed++;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`${recipient}: ${errorMsg}`);
      console.error(`[EmailService] Failed to send to ${recipient}:`, errorMsg);
    }

    // Call progress callback
    if (onProgress) {
      await onProgress(i + 1, recipients.length);
    }

    // Add small delay between emails
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  return { sent, failed, errors };
}

export function getTransporter() {
  return transporter;
}
