const transporter = require('../config/email');

/**
 * Send an email. Never throws — email failure must never crash the API.
 * @param {{ to: string, subject: string, html: string }} opts
 */
const sendEmail = async ({ to, subject, html }) => {
    try {
        await transporter.sendMail({
            from: `"GovClear Notifications" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });
        console.log(`[Email] sent → ${to} | ${subject}`);
    } catch (error) {
        console.error(`[Email] failed → ${to}:`, error.message);
        // Intentional: email is a side effect, never block the API response
    }
};

module.exports = sendEmail;
