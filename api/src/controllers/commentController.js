import { prisma } from "../prisma.js";

// LOGGED-IN USERS: Create a comment on a published post
export async function createComment(req, res, next) {
  try {
    const postId = Number(req.params.postId);
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: "Comment content is required." });
    }

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post || !post.published) {
      return res.status(404).json({ error: "Post not found." });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        authorId: req.user.id,
      },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
}

// COMMENT OWNER ONLY: Edit a comment
export async function updateComment(req, res, next) {
  try {
    const commentId = Number(req.params.commentId);
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: "Comment content is required." });
    }

    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) {
      return res.status(404).json({ error: "Comment not found." });
    }

    // Strict ownership check: ONLY the user who wrote the comment can edit it (even AUTHOR cannot)
    if (comment.authorId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden. You can only edit your own comments." });
    }

    const updatedComment = await prisma.comment.update({
      where: { id: commentId },
      data: { content },
      include: {
        author: { select: { id: true, username: true } },
      },
    });

    res.json({
      ...updatedComment,
      isEdited: updatedComment.updatedAt > updatedComment.createdAt,
    });
  } catch (err) {
    next(err);
  }
}

// COMMENT OWNER OR AUTHOR: Delete a comment
export async function deleteComment(req, res, next) {
  try {
    const commentId = Number(req.params.commentId);

    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) {
      return res.status(404).json({ error: "Comment not found." });
    }

    // Allow deletion only if user is the comment author OR the blog AUTHOR
    if (comment.authorId !== req.user.id && req.user.role !== "AUTHOR") {
      return res.status(403).json({ error: "Not authorized to delete this comment." });
    }

    await prisma.comment.delete({ where: { id: commentId } });
    res.json({ message: "Comment deleted successfully." });
  } catch (err) {
    next(err);
  }
}
