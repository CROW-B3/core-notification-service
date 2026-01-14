export interface OrganizationInviteData {
  inviteLink: string;
  organizationName: string;
  inviterName: string;
  role: string;
}

export const organizationInviteTemplate = (data: OrganizationInviteData) => ({
  subject: `You've been invited to join ${data.organizationName} on CROW`,
  html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #0a0a0a; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0a0a0a; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="520" cellpadding="0" cellspacing="0" style="max-width: 520px;">
          <tr>
            <td style="padding-bottom: 32px;">
              <img src="https://crowai.dev/favicon.webp" alt="CROW" width="40" height="40" style="display: block;">
            </td>
          </tr>
          <tr>
            <td style="background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%); border: 1px solid rgba(139, 92, 246, 0.2); border-radius: 16px; padding: 32px;">
              <h1 style="margin: 0 0 16px; font-size: 24px; font-weight: 600; color: #ffffff;">
                You're invited!
              </h1>
              <p style="margin: 0 0 24px; font-size: 16px; line-height: 1.6; color: #a1a1aa;">
                <strong style="color: #ffffff;">${data.inviterName}</strong> has invited you to join
                <strong style="color: #ffffff;">${data.organizationName}</strong> as a <strong style="color: #8b5cf6;">${data.role}</strong>.
              </p>
              <a href="${data.inviteLink}" style="display: inline-block; padding: 14px 28px; background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 500; font-size: 14px;">
                Accept Invitation
              </a>
              <p style="margin: 24px 0 0; font-size: 13px; color: #71717a;">
                Or copy this link: <span style="color: #a1a1aa; word-break: break-all;">${data.inviteLink}</span>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding-top: 32px; text-align: center;">
              <p style="margin: 0; font-size: 12px; color: #52525b;">
                © ${new Date().getFullYear()} CROW. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim(),
});
