const express = require('express')
const favicon = require('serve-favicon') // https://expressjs.com/en/resources/middleware/serve-favicon.html
const path = require('path');
const cookieParser = require('cookie-parser')
const dataFunctions = require('./data');

const app = express()
const port = 4131

app.set("views", "templates");
app.set("view engine", "pug");

app.use(cookieParser())
app.use(express.static('resources'))
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(favicon(path.join(__dirname, 'resources/images', 'favicon.ico'))) // https://expressjs.com/en/resources/middleware/serve-favicon.html

// FUNCTIONS
function check_queries(queries){
    // had to include this so my object was iterable
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries
    for (const [key, value] of Object.entries(queries)){
        if (key === ""){
            return false;
        }
        if (value === undefined){
            return false;
        }
    }
    return true;
}

// START OF EXPRESSJS SERVER ROUTING
// HOME PAGE
app.get(['/', '/home'], async (req, res) =>{
    // res.status(200).render("home.pug")
    let posts = await dataFunctions.getPosts();
    res.status(200).render("home.pug", {posts})
})

// POST PAGE
app.get('/post/:id', async (req, res) =>{
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1){
        return res.status(404).render("404.pug")
    }

    let post_array = await dataFunctions.getPost(id)
    
    if (!post_array || post_array.length === 0){
        res.status(404).render("404.pug");
    }

    let post = post_array[0]
    let comments = await dataFunctions.getComments(id);
    res.status(200).render("post.pug", {post, comments})

    // res.status(200).render("post.pug", {post})
    // res.json(post)
})

// NEW POST PAGE
app.get('/new', (req, res) =>{
    res.status(200).render("new.pug");
})

// BROWSE POSTS
app.get('/collection/:page', async (req, res) =>{
    const page = parseInt(req.params.page) || 1;
    const offset = (page - 1) * 5
    let posts = await dataFunctions.getCollectionPosts(offset);
    res.status(200).render("collection.pug", {posts, page})
    // res.json(posts)
})

// ADD POST
app.post('/api/post', async (req, res) =>{
    if (!req.get('Content-Type').startsWith("application/json") || !req.get('Content-Type')){
        return res.status(400).json({
            "status": "error",
            "errors": ["Missing or invalid Content-Type"]
        })
    }

    let errors = []
    const title = req.body.title
    const post_text = req.body.post_text

    if (!title){
        errors.push("missing post title")
    }
    if (title && title.length >= 100){
        return res.status(413).json({
            "status": "error",
            "errors": ["title is too long"]
        })
    }

    if (!post_text){
        errors.push("missing post test")
    }

    if (errors.length > 0){
        return res.status(400).json({
            "status": "error",
            "errors": ["bad request for post"]
        })
    }

    const new_post = {
        "title": title,
        "post_text": post_text
    }
    const new_post_id = await dataFunctions.addPost(new_post)
    if (new_post_id > 0){
        return res.status(201).json({
            "status": "success",
            "id": new_post_id
        })
    }
    else{
        return res.status(400).json({
            "status": "error",
            "errors": "post creation unsuccessful"
        })
    }
})

// EDIT POST
app.post('/edit_post', async (req, res) =>{
    if (!req.body || !check_queries(req.body)){
        return res.status(400).render("fail.pug")
    }

    id = Number(req.body.id)
    if (!id || (typeof id) !== "number"){
        return res.status(400).render("fail.pug")
    }
    const title = req.body.title;
    const post_text = req.body.post_text

    const post_array = await dataFunctions.getPost(id);
    if (!post_array || post_array.length === 0){
        return res.status(400).render("fail.pug")
    }
    const post = post_array[0]
    const result = await dataFunctions.updatePost(id, title, post_text)
    if (result > 0) return res.status(200).render("edit_post.pug", {post})
    else return res.status(400).render("fail.pug")
})

// DELETE POST
app.delete('/api/delete_post', async (req, res) =>{
    if (!req.get('Content-Type').startsWith("application/json") || !req.get('Content-Type')){
        return res.status(400).json({
            "status": "error",
            "errors": ["Missing or invalid Content-Type"]
        })
    }
    if (!req.body){
        return res.status(400).json({
            "status": "error",
            "errors": ["Empty body"]
        })
    }
    id = Number(req.body.id)
    if (!id || (typeof id) !== "number"){
        return res.status(400).json({
            "status": "error",
            "errors": ["Invalid post ID"]
        })
    }

    const post_array = await dataFunctions.getPost(id);
    if (!post_array || post_array.length === 0){
        return res.status(404).render("404.pug")
    }
    const post = post_array[0]
    if (!post){
        return res.status(404).json({
            "status": "error",
            "errors": ["Post could not be found"]
        })
    }

    const result = await dataFunctions.deletePost(id);
    if (result > 0){
        res.status(204).json({
            "status": "success",
            "id": id
        })
    }
    else{
        return res.status(400).json({
            "status": "error",
            "errors": "post delete unsuccessful"
        })
    }
})

// ADD COMMENT
app.post('/api/comment', async (req, res) =>{
    if (!req.get('Content-Type').startsWith("application/json") || !req.get('Content-Type')){
        return res.status(400).json({
            "status": "error",
            "errors": ["Missing or invalid Content-Type"]
        })
    }

    let errors = []
    let post_id = req.body.post_id
    let comment_name = req.body.comment_name
    let comment_text = req.body.comment_text
    if (!post_id || (typeof post_id) !== "number" || post_id <= 0){
        errors.push("invalid post id")
    }
    if (comment_name && comment_name.length >= 100){
        return res.status(413).json({
            "status": "error",
            "errors": ["commenter name is too long"]
        })
    }
    if (!comment_text){
        errors.push("missing comment test")
    }
    if (errors.length > 0){
        return res.status(400).json({
            "status": "error",
            "errors": ["bad request for comment"]
        })
    }
    const new_comment = {
        "post_id": post_id,
        "comment_name": comment_name,
        "comment_text": comment_text
    }

    const result = await dataFunctions.addComment(new_comment)
    if (result > 0){
        return res.status(201).json({
            "status": "success"
        })
    }
    else{
        return res.status(400).json({
            "status": "error"
        })
    }
})

// DELETE COMMENT
app.delete('/api/delete_comment', async (req, res) =>{
    if (!req.get('Content-Type').startsWith("application/json") || !req.get('Content-Type')){
        return res.status(400).json({
            "status": "error",
            "errors": ["Missing or invalid Content-Type"]
        })
    }
    if (!req.body){
        return res.status(400).json({
            "status": "error",
            "errors": ["Empty body"]
        })
    }
    id = Number(req.body.id)
    if (!id || (typeof id) !== "number"){
        return res.status(400).json({
            "status": "error",
            "errors": ["Invalid post ID"]
        })
    }

    const comment_array = await dataFunctions.getComment(id);
    if (!comment_array || comment_array.length === 0){
        return res.status(404).render("404.pug")
    }
    const comment = comment_array[0]
    if (!comment){
        return res.status(404).json({
            "status": "error",
            "errors": ["Post could not be found"]
        })
    }
    const result = await dataFunctions.deleteComment(id);
    if (result > 0){
        res.status(204).json({
            "status": "success",
            "id": id
        })
    }
    else{
        return res.status(400).json({
            "status": "error",
            "errors": "comment delete unsuccessful"
        })
    }
})

// 404 NOT FOUND
// syntax from slides
app.use((req, res, next) => {
    res.status(404).render("404.pug")
})

app.listen (port, () =>{
    // console.log(`Example app listening on port ${port}`)
    console.log(`Starting server http://localhost:${port}/`)
})


