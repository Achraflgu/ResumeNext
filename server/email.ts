import Mailjet from 'node-mailjet';

// Lazy Mailjet initialization
let mailjet: any = null;

function getMailjetClient(): any {
    const apiKey = process.env.MAILJET_API_KEY;
    const apiSecret = process.env.MAILJET_API_SECRET;

    if (!apiKey || !apiSecret) {
        console.warn('[EMAIL] MAILJET credentials not configured - emails will not be sent');
        return null;
    }

    console.log('[EMAIL] Mailjet configured with Key:', apiKey.substring(0, 5) + '...');

    if (!mailjet) {
        mailjet = new Mailjet({ apiKey, apiSecret });
    }
    return mailjet;
}

const FROM_EMAIL = process.env.FROM_EMAIL || "achrafgu92@gmail.com";
const FROM_NAME = "ResumeNext";
const APP_URL = process.env.APP_URL || "http://localhost:5000";

console.log('[EMAIL] Using sender email:', FROM_EMAIL);

// Debug log for env vars
console.log('[EMAIL CONFIG] FROM_EMAIL:', FROM_EMAIL);
console.log('[EMAIL CONFIG] APP_URL:', APP_URL);
console.log('[EMAIL CONFIG] MAILJET_API_KEY:', process.env.MAILJET_API_KEY ? 'SET' : 'NOT SET');

export interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
    const client = getMailjetClient();
    if (!client) {
        console.log('[EMAIL] Skipping email (no Mailjet credentials):', options.subject, 'to', options.to);
        return false;
    }

    console.log('[EMAIL] Attempting to send email via Mailjet...');
    console.log('[EMAIL] From:', FROM_EMAIL, 'To:', options.to);

    try {
        // Using v3 Send API
        const result = await client.post('send', { version: 'v3' }).request({
            FromEmail: FROM_EMAIL,
            FromName: FROM_NAME,
            Recipients: [{ Email: options.to }],
            Subject: options.subject,
            "Html-part": options.html,
        });

        console.log(`[EMAIL] Mailjet Response:`, JSON.stringify(result.body, null, 2));
        return true;
    } catch (error: any) {
        console.error('[EMAIL] Mailjet error:', error.statusCode, error.message);
        if (error.response) {
            console.error('[EMAIL] Full error:', JSON.stringify(error.response.body, null, 2));
        }
        return false;
    }
}

// Password Reset Email
export async function sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
    const resetUrl = `${APP_URL}/reset-password?token=${resetToken}`;

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 40px 20px;">
            <div style="max-width: 500px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="margin: 0; color: white; font-size: 28px; font-weight: bold;">Reset Your Password</h1>
                    <p style="margin: 10px 0 0; color: rgba(255,255,255,0.9); font-size: 16px;">We received a request to reset your password</p>
                </div>
                
                <!-- Content -->
                <div style="padding: 40px 30px;">
                    <p style="color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                        Click the button below to reset your password. This link will expire in <strong>1 hour</strong>.
                    </p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; text-decoration: none; padding: 14px 40px; border-radius: 10px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);">
                            Reset Password
                        </a>
                    </div>
                    
                    <p style="color: #94a3b8; font-size: 14px; margin: 25px 0 0; line-height: 1.5;">
                        If you didn't request this, you can safely ignore this email. Your password will remain unchanged.
                    </p>
                    
                    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                    
                    <p style="color: #94a3b8; font-size: 12px; margin: 0; line-height: 1.5;">
                        If the button doesn't work, copy and paste this link:<br>
                        <a href="${resetUrl}" style="color: #6366f1; word-break: break-all;">${resetUrl}</a>
                    </p>
                </div>
                
                <!-- Footer -->
                <div style="background: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="margin: 0; color: #94a3b8; font-size: 13px;">
                        © ${new Date().getFullYear()} ResumeNext. All rights reserved.
                    </p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail({
        to: email,
        subject: "Reset Your Password - ResumeNext",
        html,
    });
}

// Email Verification Email
export async function sendVerificationEmail(email: string, verificationToken: string, name?: string): Promise<boolean> {
    const verifyUrl = `${APP_URL}/verify-email?token=${verificationToken}`;

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 40px 20px;">
            <div style="max-width: 500px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="margin: 0; color: white; font-size: 28px; font-weight: bold;">Welcome to ResumeNext! 🎉</h1>
                    <p style="margin: 10px 0 0; color: rgba(255,255,255,0.9); font-size: 16px;">Please verify your email address</p>
                </div>
                
                <!-- Content -->
                <div style="padding: 40px 30px;">
                    <p style="color: #475569; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                        Hi${name ? ` <strong>${name}</strong>` : ''},<br><br>
                        Thanks for signing up! Please verify your email address to get started with building your professional resume.
                    </p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verifyUrl}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; text-decoration: none; padding: 14px 40px; border-radius: 10px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);">
                            Verify Email Address
                        </a>
                    </div>
                    
                    <p style="color: #94a3b8; font-size: 14px; margin: 25px 0 0; line-height: 1.5;">
                        This verification link will expire in <strong>24 hours</strong>.
                    </p>
                    
                    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">
                    
                    <p style="color: #94a3b8; font-size: 12px; margin: 0; line-height: 1.5;">
                        If the button doesn't work, copy and paste this link:<br>
                        <a href="${verifyUrl}" style="color: #6366f1; word-break: break-all;">${verifyUrl}</a>
                    </p>
                </div>
                
                <!-- Footer -->
                <div style="background: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="margin: 0; color: #94a3b8; font-size: 13px;">
                        © ${new Date().getFullYear()} ResumeNext. All rights reserved.
                    </p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail({
        to: email,
        subject: "Verify Your Email - ResumeNext",
        html,
    });
}

// Contact Notification Email
export async function sendContactNotificationEmail(
    ownerEmail: string,
    ownerName: string,
    contactData: { name: string; email: string; message: string; resumeTitle: string }
): Promise<boolean> {
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 40px 20px;">
            <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px; text-align: center;">
                    <h1 style="margin: 0; color: white; font-size: 24px; font-weight: bold;">New Message Received! 📥</h1>
                </div>
                
                <div style="padding: 30px;">
                    <p style="color: #475569; font-size: 16px; margin: 0 0 20px;">
                        Hi <strong>${ownerName}</strong>,<br><br>
                        You have received a new message through your portfolio: <strong>${contactData.resumeTitle}</strong>.
                    </p>
                    
                    <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; margin-bottom: 25px;">
                        <p style="margin: 0 0 10px; color: #64748b; font-size: 14px; text-transform: uppercase; font-weight: bold;">From</p>
                        <p style="margin: 0 0 15px; color: #1e293b; font-size: 16px;"><strong>${contactData.name}</strong> (${contactData.email})</p>
                        
                        <p style="margin: 0 0 10px; color: #64748b; font-size: 14px; text-transform: uppercase; font-weight: bold;">Message</p>
                        <p style="margin: 0; color: #1e293b; font-size: 16px; line-height: 1.6; font-style: italic;">
                            "${contactData.message}"
                        </p>
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="${APP_URL}/contacts" style="display: inline-block; background: #4f46e5; color: white; text-decoration: none; padding: 12px 30px; border-radius: 8px; font-weight: 600; font-size: 15px;">
                            View in Dashboard
                        </a>
                    </div>
                </div>
                
                <div style="background: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="margin: 0; color: #94a3b8; font-size: 12px;">
                        This is an automated notification from your ResumeNext portfolio.
                    </p>
                </div>
            </div>
        </body>
        </html>
    `;

    return sendEmail({
        to: ownerEmail,
        subject: `New Message from ${contactData.name} - ResumeNext`,
        html,
    });
}

