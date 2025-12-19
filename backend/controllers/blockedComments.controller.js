import BlockedWord from "../models/blocked.model.js";

export const createBlockedComment = async (req, res) => {
    const { text, adminId } = req.body;
    console.log(req.body)

    try {
        const blockedComment = await BlockedWord.create({ text: text, source: "admin", status: "blocked" }); // admin_id: adminId
        res.status(201).json({ message: "Comment is deleted successfully" });
    } catch (error) {
        console.error("createBlockedComment error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}