import { prisma } from "../prisma.js";

// PUBLIC: Get all published posts
export async function getPublishedPosts(req, res, next) {
  try {
    const posts = await prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, username: true } },
        _count: { select: { comments: true } },
      },
    });
    res.json(posts);
  } catch (err) {
    next(err);
  }
}

// AUTHOR ONLY: Get all posts (both published & unpublished drafts)
export async function getAllPostsAdmin(req, res, next) {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, username: true } },
        _count: { select: { comments: true } },
      },
    });
    res.json(posts);
  } catch (err) {
    next(err);
  }
}

// PUBLIC: Get a single published post with its comments
export async function getPostById(req, res, next) {
  try {
    const postId = Number(req.params.postId);

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: { select: { id: true, username: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, username: true } },
          },
        },
      },
    });

    if (!post || !post.published) {
      return res.status(404).json({ error: "Post not found." });
    }

    res.json(post);
  } catch (err) {
    next(err);
  }
}

// AUTHOR ONLY: Create a new post
export async function createPost(req, res, next) {
  try {
    const { title, content, published = false } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title and content are required." });
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        published: Boolean(published),
        authorId: req.user.id,
      },
    });

    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
}

// AUTHOR ONLY: Update a post (edit text or toggle published status)
export async function updatePost(req, res, next) {
  try {
    const postId = Number(req.params.postId);
    const { title, content, published } = req.body;

    const existingPost = await prisma.post.findUnique({ where: { id: postId } });
    if (!existingPost) {
      return res.status(404).json({ error: "Post not found." });
    }

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        title: title !== undefined ? title : existingPost.title,
        content: content !== undefined ? content : existingPost.content,
        published: published !== undefined ? Boolean(published) : existingPost.published,
      },
    });

    res.json(updatedPost);
  } catch (err) {
    next(err);
  }
}

// AUTHOR ONLY: Delete a post
export async function deletePost(req, res, next) {
  try {
    const postId = Number(req.params.postId);

    const existingPost = await prisma.post.findUnique({ where: { id: postId } });
    if (!existingPost) {
      return res.status(404).json({ error: "Post not found." });
    }

    await prisma.post.delete({ where: { id: postId } });
    res.json({ message: "Post deleted successfully." });
  } catch (err) {
    next(err);
  }
}
