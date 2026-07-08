// src/services/emailService.js (GMAIL NODEMAILER VERSION)
// ========================================================
import nodemailer from "nodemailer";
import { EMAIL_TEMPLATES } from "../constants/emailTemplates.js";
import { logger } from "../utils/logger.js";

// Create transporter with retry logic
const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
    pool: true,
    maxConnections: 1,
    maxMessages: 5,
    rateDelta: 2000,
    rateLimit: 5,
  });
};

let transporter = createTransporter();

const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
    logger.success(`Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    logger.error(`Failed to send email to ${to}: ${error.message}`);
    // Recreate transporter on error
    transporter = createTransporter();

    const fallbackEnabled =
      process.env.NODE_ENV !== "production" ||
      process.env.EMAIL_FALLBACK === "true";

    if (fallbackEnabled) {
      logger.warn(
        `Email delivery failed for ${to}; continuing without blocking the request. ${error.message}`,
      );
      return { success: false, fallback: true, error: error.message };
    }

    throw new Error(`Failed to send email: ${error.message}`);
  }
};

export const emailService = {
  async sendOtpEmail(email, otp) {
    const result = await sendEmail(
      email,
      "Email Verification - ShopHub",
      EMAIL_TEMPLATES.OTP(otp),
    );

    if (!result.success && process.env.NODE_ENV !== "production") {
      console.warn(`[OTP] Email delivery failed. OTP for ${email}: ${otp}`);
    }

    return result;
  },

  async sendPasswordResetEmail(user, resetToken) {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    return sendEmail(
      user.email,
      "Password Reset Request - ShopHub",
      EMAIL_TEMPLATES.PASSWORD_RESET(user.name, resetUrl),
    );
  },

  async sendPasswordChangeConfirmation(user) {
    try {
      await sendEmail(
        user.email,
        "Password Changed Successfully - ShopHub",
        EMAIL_TEMPLATES.PASSWORD_CHANGED(user.name),
      );
      return true;
    } catch (error) {
      logger.warn("Confirmation email failed but password was changed");
      return false;
    }
  },

  async sendContactEmails(contactData) {
    // Send to admin
    await sendEmail(
      process.env.ADMIN_EMAIL,
      `New Contact Form: ${contactData.subject}`,
      EMAIL_TEMPLATES.CONTACT_ADMIN(
        contactData.firstName,
        contactData.lastName,
        contactData.email,
        contactData.phone,
        contactData.subject,
        contactData.message,
      ),
    );

    // Send confirmation to user
    await sendEmail(
      contactData.email,
      "We received your message - ShopHub",
      EMAIL_TEMPLATES.CONTACT_USER(contactData.firstName, contactData.subject),
    );

    return true;
  },

  async sendContactReply(contact, reply) {
    return sendEmail(
      contact.email,
      `Re: ${contact.subject}`,
      EMAIL_TEMPLATES.CONTACT_REPLY(contact.firstName, contact.subject, reply),
    );
  },
};
