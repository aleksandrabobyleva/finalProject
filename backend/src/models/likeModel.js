import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post", default: null },
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
  },
  { timestamps: true },
);

likeSchema.pre("validate", function (next) {
  const hasPost = !!this.post;
  const hasComment = !!this.comment;

  if (hasPost === hasComment) {
    return next(
      new Error("Like must reference either post OR comment (exactly one)."),
    );
  }
  next();
});

const Like = mongoose.model("Like", likeSchema);
export default Like;
