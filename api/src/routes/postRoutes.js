import { Router } from "express";
import { verifyToken, isAuthor } from "../middleware/authMiddleware.js";
import {
  getPublishedPosts,
  getAllPostsAdmin,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/postController.js";
import {
  createComment,
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";

const router = Router();

// Admin post list (must come BEFORE /:postId so "admin" isn't treated as a postId!)
router.get("/admin/all", verifyToken, isAuthor, getAllPostsAdmin);

// Public post routes
router.get("/", getPublishedPosts);
router.get("/:postId", getPostById);

// Protected Author post routes
router.post("/", verifyToken, isAuthor, createPost);
router.put("/:postId", verifyToken, isAuthor, updatePost);
router.delete("/:postId", verifyToken, isAuthor, deletePost);

// Nested comment routes
router.post("/:postId/comments", verifyToken, createComment);
router.put("/:postId/comments/:commentId", verifyToken, updateComment);
router.delete("/:postId/comments/:commentId", verifyToken, deleteComment);

export default router;
