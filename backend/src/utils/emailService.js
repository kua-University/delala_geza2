// Email service (simplified for now - logs instead of sending emails)
async function sendVerificationEmail(email, token) {
  console.log("[Email] Would send verification email to " + email + " with token: " + token);
  console.log("[Email] Verification link: http://localhost:3000/verify-email?token=" + token);
  return true;
}

async function sendPasswordResetEmail(email, token) {
  console.log("[Email] Would send password reset email to " + email + " with token: " + token);
  console.log("[Email] Reset link: http://localhost:3000/reset-password?token=" + token);
  return true;
}

async function sendBookingConfirmation(email, bookingDetails) {
  console.log("[Email] Would send booking confirmation to " + email);
  console.log("[Email] Booking details:", bookingDetails);
  return true;
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendBookingConfirmation
};