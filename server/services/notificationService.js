const nodemailer = require('nodemailer');
const twilio = require('twilio');

const createMailTransport = () => {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return null;
    }
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

const createTwilioClient = () => {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_FROM_NUMBER) {
        return null;
    }
    return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
};

const sendEmail = async (to, subject, text) => {
    if (!to) return;
    const transporter = createMailTransport();
    if (!transporter) {
        console.log(`[Notification:Email:Skipped] ${subject} -> ${to}`);
        return;
    }
    await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
    });
};

const sendSms = async (to, body) => {
    if (!to) return;
    const client = createTwilioClient();
    if (!client) {
        console.log(`[Notification:SMS:Skipped] ${body} -> ${to}`);
        return;
    }
    await client.messages.create({
        body,
        from: process.env.TWILIO_FROM_NUMBER,
        to,
    });
};

const sendComplaintCreatedNotification = async (complaint, user) => {
    const subject = `Complaint registered: ${complaint.title}`;
    const text = `Your complaint "${complaint.title}" has been registered with status ${complaint.status}. Assigned department: ${complaint.assignedDepartment}. SLA due: ${complaint.slaDueAt ? new Date(complaint.slaDueAt).toLocaleString() : 'N/A'}.`;
    await Promise.allSettled([
        sendEmail(user?.email, subject, text),
        sendSms(user?.phone, text),
    ]);
};

const sendStatusUpdateNotification = async (complaint, actor) => {
    const subject = `Complaint status updated: ${complaint.title}`;
    const text = `Complaint "${complaint.title}" is now ${complaint.status}. Updated by ${actor?.name || 'Admin'}.${complaint.approvalNote ? ` Note: ${complaint.approvalNote}` : ''}`;
    await Promise.allSettled([
        sendEmail(complaint.user?.email, subject, text),
        sendSms(complaint.user?.phone, text),
    ]);
};

module.exports = {
    sendComplaintCreatedNotification,
    sendStatusUpdateNotification,
};
