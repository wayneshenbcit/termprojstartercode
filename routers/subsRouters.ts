// const { ensureAuthenticated } = require("../middleware/checkAuth");
import express from "express";
//import * as database from "../controller/postController";
import * as fake_db from "../fake-db";

const router = express.Router();

router.get("/list", async (req, res) => {
  // ⭐ TODO

  const subs = await fake_db.getSubs();
  res.render("subs", { subs });

});

router.get("/show/:subname", async (req, res) => {
  // ⭐ TODO

  const subname = req.params.subname;
  const posts = await fake_db.getPosts(20, subname);
  const user = await req.user;
  res.render("sub", { posts, subname, user });

});

export default router;
