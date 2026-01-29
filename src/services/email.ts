import { Resend } from 'resend';

interface EmailTemplate {
  subject: string;
  html: string;
}

interface OrganizationInviteData {
  inviteLink: string;
  organizationName: string;
  inviterName: string;
  role: string;
}

interface WelcomeData {
  name: string;
}

interface VerificationData {
  verificationLink: string;
}

type TemplateData = OrganizationInviteData | WelcomeData | VerificationData;

const templates = {
  'organization-invite': (data: OrganizationInviteData): EmailTemplate => ({
    subject: `You've been invited to join ${data.organizationName} on CROW`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Organization Invitation</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">CROW</h1>
          </div>
          <div style="background: #ffffff; padding: 40px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">You've been invited!</h2>
            <p style="font-size: 16px; color: #666;">
              <strong>${data.inviterName}</strong> has invited you to join <strong>${data.organizationName}</strong> as a <strong>${data.role}</strong>.
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.inviteLink}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                Accept Invitation
              </a>
            </div>
            <p style="font-size: 14px; color: #999; margin-top: 30px; padding-top: 30px; border-top: 1px solid #e0e0e0;">
              If you didn't expect this invitation, you can safely ignore this email.
            </p>
          </div>
        </body>
      </html>
    `,
  }),

  welcome: (data: WelcomeData): EmailTemplate => ({
    subject: 'Welcome to CROW!',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to CROW</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">CROW</h1>
          </div>
          <div style="background: #ffffff; padding: 40px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Welcome to CROW, ${data.name}! 🎉</h2>
            <p style="font-size: 16px; color: #666;">
              Thank you for joining CROW. We're excited to have you on board!
            </p>
            <p style="font-size: 16px; color: #666;">
              Get started by connecting your products and sources to unlock powerful insights.
            </p>
          </div>
        </body>
      </html>
    `,
  }),

  verification: (data: VerificationData): EmailTemplate => ({
    subject: 'Verify your email address',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Email</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">CROW</h1>
          </div>
          <div style="background: #ffffff; padding: 40px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333; margin-top: 0;">Verify your email address</h2>
            <p style="font-size: 16px; color: #666;">
              Click the button below to verify your email address and complete your registration.
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${data.verificationLink}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                Verify Email
              </a>
            </div>
            <p style="font-size: 14px; color: #999; margin-top: 30px; padding-top: 30px; border-top: 1px solid #e0e0e0;">
              If you didn't create this account, you can safely ignore this email.
            </p>
          </div>
        </body>
      </html>
    `,
  }),
};

export const sendEmail = async (
  resendApiKey: string,
  to: string,
  template: keyof typeof templates,
  data: TemplateData,
  fromEmail: string,
  fromName: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const resend = new Resend(resendApiKey);
    const emailTemplate = templates[template](data as any);

    const result = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to: [to],
      subject: emailTemplate.subject,
      html: emailTemplate.html,
    });

    if (result.error) {
      console.error('Resend API error:', result.error);
      return { success: false, error: result.error.message };
    }

    console.warn('Email sent successfully:', result.data);
    return { success: true };
  } catch (error) {
    console.error('Failed to send email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};
