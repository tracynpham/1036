# CSCI 4131 Final Project 
## by Tracy Pham

the styling of my blog was heavily inspired by the HTML theme my old tumblr blog had. you can view it here @ https://0777ml.tumblr.com/ 

### How to launch Final Project
1) Create two terminals
2) In the first one, launch tunnel.js by entering into the command line:
    * node tunnel.js 
- Log into SSH 
3) In the second one, launch server.js by entering into the command line:
    * node server.js
* This will then launch the local host server: http://localhost:4131/
You can then go to the port and view the final project

### URLS needed
* /, /home - home page for the blog
* /post/:id - unique post page for corresponing post id
* /new - new post page, use this to add a post
* /collection/:page - browse collection of all of the posts, pagination

### APIs and POST/DELETE routes
* /api/post - api route used to add new posts
* /edit_post - route used in form to update a post's content
* /api/delete_post - api route used to delete posts
* /api/comment - api route used to add new comments
* /api/delete_comment - api route used to delete commetns

### NOTE:
* I was testing this on a pretty big monitor, so when the window size is smaller, it can make the images lookk weird. My monitor size is 1920x1080
* My SQL information will be included in tunnel.js
* maybe not straightforward but to view a post's page, you can click on the post's title or publication date

### Features implemented
## C-Grade
* Database of blog posts 
    * (with an ID, blog post title, publication date, and blog post text) 
    * white space is preserved in blog post text
* Unique blog post pages 
* Blog home page with the 5 most recent posts
* Can create blog posts (/new)
* Can edit and delete blog posts inside of the unique blog post page (has edit and delete buttons)
## B-Grade
* Database of comments
    * (with an ID, blog post ID, comment name, and comment text)
* Comments are in descending id order
* Can add comments and delete comments
    * (I did not implement user support so they can be deleted by anybody, so with that, the POV of my website is assuming you are an admin)
* Can browse collection of blogs (/collection/:page)
    * Opted for pagination