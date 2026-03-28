const submitButton = document.getElementById("submitButton");
submitButton.addEventListener("click", async function(event){
    event.preventDefault();
    const title = document.getElementById("title")
    const post_text = document.getElementById("post_text")
    const post_data = {
        "title": title.value,
        "post_text": post_text.value
    }

    const url = "/api/post";
    const response = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json; charset=utf-8"},
        body: JSON.stringify(post_data)
    });

    const body = await response.json();

    const postSuccess = document.getElementById("postSuccess")
    const viewPost = document.getElementById("viewPost");
    const status = document.getElementById("status")

    if (body["status"] === "success"){
        postSuccess.hidden = false;
        const elements = document.querySelectorAll(".successPost")
        for (const element of elements){
            element.hidden = false;
        }
        postSuccess.style.backgroundColor = "rgba(103, 255, 103, 0.7)"
        viewPost.setAttribute("action", `/post/${body.id}`)
    }
    else if (body["status"] === "error"){
        postSuccess.hidden = false;
        postSuccess.style.backgroundColor = "rgba(255, 103, 103, 0.7)"
        status.innerText = "error with creating order"
    }
    else{
        postSuccess.hidden = true;
    }
})