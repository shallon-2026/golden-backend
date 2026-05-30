const cron = require('node-cron');
const PendingWish = require('../models/PendingWish');
const Wish = require('../models/Wish');
const { sendWishEmail } = require('../config/mailer');

const init = () => {
  // Run every 5 minutes to send pending offline wishes
  cron.schedule('*/5 * * * *', async () => {
    try {
      const pendingWishes = await PendingWish.find({}).limit(10);
      
      if (pendingWishes.length === 0) return;
      
      console.log(`📬 Processing ${pendingWishes.length} pending wish(es)...`);
      
      for (const pending of pendingWishes) {
        try {
          await sendWishEmail(pending.recipients, pending.wish, pending.senderName);
          
          // Update wish status
          await Wish.findOneAndUpdate(
            { sessionId: pending.sessionId, wish: pending.wish },
            { status: 'sent', sentAt: new Date() }
          );
          
          // Remove from pending
          await PendingWish.findByIdAndDelete(pending._id);
          
          console.log(`✅ Pending wish sent for session: ${pending.sessionId}`);
        } catch (err) {
          console.error(`❌ Failed to send pending wish:`, err.message);
          
          // Increment attempt count
          await PendingWish.findByIdAndUpdate(pending._id, {
            $inc: { attempts: 1 },
            lastAttemptAt: new Date(),
          });
          
          // Remove after 10 failed attempts
          if (pending.attempts >= 10) {
            await PendingWish.findByIdAndDelete(pending._id);
            console.warn(`🗑️ Removed wish after 10 failed attempts`);
          }
        }
      }
    } catch (error) {
      console.error('Scheduler error:', error.message);
    }
  });

  console.log('⏰ Background scheduler initialized (pending wishes, task reminders)');
};

module.exports = { init };