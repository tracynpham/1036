// to format the time for the blog post
console.log('home.js loaded')
const time = document.querySelector("p.post_time")
const rawTime = time.textContent.trim();
const date = new Date(rawTime);
// to format the datetime to javascript date nicely
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleDateString
const formatted = date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
}).replace(',', '');
time.textContent = formatted;

// javascript to show and hide form
const showEdit = document.getElementById("edit_button");
const cancelEdit = document.getElementById("cancelEdit")
const showDelete = document.getElementById("delete_button");
const cancelDelete = document.getElementById("cancelDelete")
const deleteForm = document.getElementById("deleteForm")

showEdit.addEventListener("click", function(){
    editForm.style.display = "flex";
})

cancelEdit.addEventListener("click", function(){
    editForm.style.display = "none";
})

showDelete.addEventListener("click", function(){
    deleteForm.style.display = "flex";
})

cancelDelete.addEventListener("click", function(){
    deleteForm.style.display = "none";
})

// delete post
const deletePost = document.getElementById("deletePost")
deletePost.addEventListener("click", async function(event){
    event.preventDefault();
    const id = deletePost.dataset.id;
    const url = "/api/delete_post";
    const response = await fetch(url, {
        method: "DELETE",
        headers: {"Content-Type": "application/json; charset=utf-8"},
        body: JSON.stringify({"id": id})
    });

    const deleteStatus = document.getElementById("deleteStatus")
    const post_status = document.getElementById("post_status");
    if (response.status === 204){
        deleteStatus.hidden = false;
        deleteStatus.style.backgroundColor = "rgba(103, 255, 103, 0.7)"
        post_status.innerText = "post deleted successfully!"
    }
    else if (response.status === 404){
        deleteStatus.hidden = false;
        deleteStatus.style.backgroundColor = "rgba(255, 103, 103, 0.7)"
        post_status.innerText = "failed because post can not be found"
    }
    else if (response.status === 400){
        deleteStatus.hidden = false;
        deleteStatus.style.backgroundColor = "rgba(255, 103, 103, 0.7)"
        post_status.innerText = "failed because post id was invalid"
    }
    else{
        deleteStatus.hidden = false;
        deleteStatus.style.backgroundColor = "rgba(255, 103, 103, 0.7)"
        post_status.innerText = "an unknown error has occured"
    }
})

// add comment
const addComment = document.getElementById("addComment")
addComment.addEventListener("click", async function(event){
    event.preventDefault();
    const post_id = addComment.dataset.id;
    const comment_name = document.getElementById("comment_name")
    const comment_text = document.getElementById("comment_text")

    const comment_data = {
        "post_id": Number(post_id),
        "comment_name": comment_name.value,
        "comment_text": comment_text.value
    }
    const url = "/api/comment"
    const response = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json; charset=utf-8"},
        body: JSON.stringify(comment_data)
    });

    const body = await response.json();
    
    if (body.status === "success"){
        // create new comment in DOM
        const comments = document.getElementById("comments");
        const newComment = document.createElement("div")
        newComment.classList.add("comment")
        
        const hr = document.createElement("hr")
        comments.prepend(hr);
        
        newComment.innerHTML = `
            <h2 class="post_info post_text">${comment_name.value}</h2>
            <p class="post_info post_text">${comment_text.value}</p>
            <button class="custom_button x_button" data-id="${body.id}">x</button>
        `
        comments.prepend(newComment)
    }

})

// delete comment
const deleteButtons = document.querySelectorAll(".x_button");
for (const button of deleteButtons){
    button.addEventListener("click", async function(event){
        const commentid = button.dataset.id;
        const url = "/api/delete_comment"
        const response = await fetch(url, {
            method: "DELETE",
            headers: {"Content-Type": "application/json; charset=utf-8"},
            body: JSON.stringify({"id": commentid})
        })
        if (response.status === 204){
            console.log("deleted successfully")
            const comment = button.closest(".comment"); // https://developer.mozilla.org/en-US/docs/Web/API/Element/closest
            if (comment) comment.remove();
        }
        else{
            const body = await response.json();
            console.log(body)
        }
    })
}