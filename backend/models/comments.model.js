import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    status: {
        type: String,
        required: true,
    }
    },
    {
        timestamps: true,
        collection: "test_collection",
    });

const Comment = mongoose.model("Comment", commentSchema);
export default Comment;