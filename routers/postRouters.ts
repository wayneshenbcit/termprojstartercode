// @ts-nocheck
import express from "express";
//import * as database from "../controller/postController";
const router = express.Router();
import { ensureAuthenticated } from "../middleware/checkAuth";
import * as fake_db from "../fake-db";

import { addPost,
    debug,
    getUser,
    getUserByUsername,
    getPosts,
    getPost,
    addPost,
    editPost,
    deletePost,
    getSubs,
    addComment,
    decoratePost,
    setVote,
    getVotesForPost,
    votes } from "../fake-db";

router.get("/", async (req, res) => {
  const posts = await fake_db.getPosts(20);
  const user = await req.user;
  res.render("posts", { posts, user });
});

router.get("/create", ensureAuthenticated, (req, res) => {
  res.render("createPosts");
});

router.post("/create", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  //from Lecture notes
  const { title, link, description, subgroup } = req.body;
  const currentUser = await req.user;
  const createPost = addPost(title, link, currentUser.id, description, subgroup);
  res.redirect(`/posts/show/${createPost.id}`); 

});

router.get("/show/:postid", async (req, res) => {
  // ⭐ TODO

  const postId = Number(req.params.postid);
  const post = await fake_db.getPost(postId);
  const user = await req.user;
  res.render("individualPost", { post, user });  


});

router.get("/edit/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await fake_db.getPost(postId);
  const user = await req.user;

  if (!post || post.creator.id !== user.id) {
    return res.redirect("/posts");
  }

  res.render("editPost", { post });
});

router.post("/edit/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await fake_db.getPost(postId);
  const user = await req.user;

  if (!post || post.creator.id !== user.id) {
    return res.redirect("/posts");
  }

  const { title, link, description, subgroup } = req.body;
  await fake_db.editPost(postId, { title, link, description, subgroup });

  res.redirect(`/posts/show/${postId}`);

});

router.get("/deleteconfirm/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await fake_db.getPost(postId);
  const user = await req.user;

  if (!post || post.creator.id !== user.id) {
    return res.redirect("/posts");
  }

  res.render("deleteConfirm", { post });
});

router.post("/delete/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const postId = Number(req.params.postid);
  const post = await fake_db.getPost(postId);
  const user = await req.user;

  if (!post || post.creator.id !== user.id) {
    return res.redirect("/posts");
  }

  await fake_db.deletePost(postId);

  res.redirect("/posts");

});

router.post(
  "/comment-create/:postid",
  ensureAuthenticated,
  async (req, res) => {
    // ⭐ TODO
    const postId = Number(req.params.postid);
    const { description } = req.body;
    const user = await req.user;

    if (description && description.trim() !== "") {
      await fake_db.addComment(postId, user.id, description);
    }

    res.redirect(`/posts/show/${postId}`);
    
  }
);

//*************************************************************************************************
//<!--
//  Citation / Attribution:
//  Assistance from Google Gemini was used to help implement the router.post("/vote/:postid function.
//-->
router.post("/vote/:postid", ensureAuthenticated, async (req, res) => {

  const postId = Number(req.params.postid);
  const user = await req.user;
  const setVoteTo = Number(req.body.setvoteto);
  
  const post = await fake_db.getPost(postId);
  const currentVote = post.votes.find((v) => v.user_id === user.id);

  if (setVoteTo === 0 && currentVote) {
    const index = votes.indexOf(currentVote);
    if (index !== -1) votes.splice(index, 1);
  } else if (currentVote) {
    currentVote.value = setVoteTo; 
  } else if (setVoteTo === 1 || setVoteTo === -1) {
    votes.push({ user_id: user.id, post_id: postId, value: setVoteTo });
  }

  res.redirect(`/posts/show/${postId}`);

})
//*************************************************************************************************



export default router;
