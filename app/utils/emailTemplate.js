export const getVerificationEmailTemplate = (code, vendorCode = "") => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Your Verification Code</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #F6F2EA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #F6F2EA; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="100%" max-width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
                <tr>
                  <td style="padding: 30px 40px; border-bottom: 2px solid #0B1F3A;">
                    <h1 style="margin: 0; color: #0B1F3A; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                      Shafay<span style="color: #C6A15B;">.</span>
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <h2 style="margin: 0 0 10px 0; color: #0B1F3A; font-size: 22px;">Your Verification Code</h2>
                    <p style="margin: 0 0 30px 0; color: #6b778a; font-size: 15px; line-height: 1.6;">
                      Please use the code below to verify your email address. This code is valid for 10 minutes.
                    </p>
                    <div style="background-color: #F6F2EA; border-radius: 8px; padding: 30px 20px; text-align: center; margin-bottom: 30px;">
                      <span style="font-family: 'Courier New', Courier, monospace; font-size: 46px; font-weight: 700; letter-spacing: 12px; color: #0B1F3A; margin-left: 12px;">
                        ${code}
                      </span>
                    </div>
                    ${
                      vendorCode
                        ? `<p style="margin: 0 0 20px 0; color: #6b778a; font-size: 14px;">Your vendor ID: <b style="color: #0B1F3A;">${vendorCode}</b></p>`
                        : ""
                    }
                    <p style="margin: 0; color: #6b778a; font-size: 13px; line-height: 1.5;">
                      If you did not request this code, you can safely ignore this email. Someone may have typed your email address by mistake.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 20px 40px; background-color: #fafafa; border-top: 1px solid #eeeeee;">
                    <p style="margin: 0; color: #999999; font-size: 12px;">
                      © ${new Date().getFullYear()} Shafay Properties Ltd. All rights reserved.<br>
                      Lagos, Nigeria.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
};