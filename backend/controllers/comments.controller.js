// controllers/comments.controller.js
import Comment from "../models/comments.model.js";
import BlockedWord from "../models/blocked.model.js";
import User from "../models/users.model.js"; // للـ populate على admin_id

export const getCommentStats = async (req, res) => {
  try {
    const latestLimit = parseInt(req.query.latestLimit) || 5;

    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

    // 1) عدد الكومنتات المحجوبة (status = 'blocked')
    const blockedCountPromise = Comment.countDocuments({ status: "Blocked" });

    // 2) عدد جميع الكومنتات
    const totalCountPromise = Comment.countDocuments({});

    // 3) آخر كومنتات محجوبة
    const latestBlockedPromise = Comment.find({ status: "Blocked" })
      .sort({ createdAt: -1 })
      .limit(latestLimit)
      .select("_id status createdAt updatedAt")
      .lean();

    // 4) الكلمات المحجوبة + الأدمن اللي أضافها (نستخدم BlockedWord + User)
    const blockedWordsWithAdminPromise = BlockedWord.find({})
      .populate({
        path: "admin_id",
        model: User,
        select: "userName email",
      })
      .lean();

    // 5) عدد الكومنتات المحجوبة خلال آخر 5 دقائق
    const blockedLast5Promise = Comment.countDocuments({
      status: "Blocked",
      createdAt: { $gte: fiveMinutesAgo },
    });

    // 6) عدد كل الكومنتات خلال آخر 5 دقائق
    const totalLast5Promise = Comment.countDocuments({
      createdAt: { $gte: fiveMinutesAgo },
    });

    // نشغل كل الوعود مع بعض
    const [
      blockedCount,
      totalCount,
      latestBlocked,
      blockedWordsWithAdmin,
      blockedLast5,
      totalLast5,
    ] = await Promise.all([
      blockedCountPromise,
      totalCountPromise,
      latestBlockedPromise,
      blockedWordsWithAdminPromise,
      blockedLast5Promise,
      totalLast5Promise,
    ]);

    // 7) النِسَب الكلية وآخر 5 دقائق
    const blockedPercentage =
      totalCount === 0 ? 0 : (blockedCount / totalCount) * 100;

    const blockedPercentageLast5 =
      totalLast5 === 0 ? 0 : (blockedLast5 / totalLast5) * 100;

    // نرجع JSON للفرونت
    return res.json({
      // المتطلبات الأساسية
      blockedCount,          // 1- Number of blocked comments
      totalCount,            // 2- Number of all comments
      latestBlocked,         // 3- Latest blocked comments (status + createdAt)
      blockedPercentage,     // 5- Percentage of blocked messages

      // 4- باستخدام BlockedWord + User
      blockedWordsWithAdmin, // لكل كلمة محجوبة مين الأدمن اللي أضافها

      // المتطلبات الإضافية (آخر 5 دقائق)
      blockedLast5,          // Number of blocked comments in last 5 minutes
      totalLast5,            // Number of total comments in last 5 minutes
      blockedPercentageLast5 // "Toxicity" آخر 5 دقائق
    });
  } catch (error) {
    console.error("getCommentStats error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
