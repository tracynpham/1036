const mysql = require("mysql2/promise");

var connPool = mysql.createPool({
  connectionLimit: 5, // it's a shared resource, let's not go nuts.
  host: "127.0.0.1", // this will work
  user: "", //"your username",
  database: "", //"your database",
  password: "" //"your password", // we really shouldn't be saving this here long-term -- and I probably shouldn't be sharing it with you...
});

// data functions for blog posts
async function getPosts(){ 
    let connection;
    try{
        connection = await connPool.getConnection();
        const sql_query = `
            SELECT * FROM blogPosts
            ORDER BY id
            DESC
            LIMIT 5
        `
        const [results] = await connection.execute(sql_query);
        return results
    }
    catch(err){
        console.log(err);
        return null;
    }
    finally{
        if (connection){
            connection.release();
        }
    }
}

async function getPost(id){
    let connection;
    try{
        connection = await connPool.getConnection();
        const sql_query = `
            SELECT * FROM blogPosts
            where id = ?;`
        const [post] = await connection.execute(sql_query, [id]);
        return post
    }
    catch(err){
        console.log(err)
        return null;
    }
    finally{
        if (connection){
            connection.release();
        }
    }
}

async function addPost(data){
    let connection;
    const title = data.title;
    const post_text = data.post_text;
    try{
        connection = await connPool.getConnection()
        let sql_query = `
            INSERT INTO blogPosts
            (title, pub_date, post_text)
            VALUES
            (?, NOW(), ?);
        `
        const [results] = await connection.execute(sql_query, [title, post_text])
        // return results.affectedRows === 1 ? 1 : -1
        if (results.affectedRows === 1){
            sql_query = `
                SELECT id FROM blogPosts
                WHERE title = ? AND post_text = ?;
            `
            const [id] = await connection.execute(sql_query, [title, post_text])
            return id[0].id;
        }
        else{
            return -1;
        }
    }
    catch(err){
        console.log(err)
        return -1;
    }
    finally{
        if (connection){
            connection.release();
        }
    }
}

async function updatePost(id, title, post_text){
    let connection;
    try{
        connection = await connPool.getConnection();
        const sql_query = `
            UPDATE blogPosts
            SET title = ?, post_text = ?
            WHERE id = ?;
        `
        const [results] = await connection.execute(sql_query, [title, post_text, id])
        return results.affectedRows === 1 ? 1 : -1
    }
    catch(err){
        console.log(err)
        return -1;
    }
    finally{
        if (connection){
            connection.release()
        }
    }
}

async function deletePost(id){
    let connection;
    try{
        connection = await connPool.getConnection();
        let sql_query = `
            DELETE FROM comments
            WHERE post_id = ?;
            `
        await connection.execute(sql_query, [id])
        
        // return results.affectedRows === 1 ? 1 : -1
        sql_query = `
        DELETE FROM blogPosts
        WHERE id = ?;
        `
        const [results] = await connection.execute(sql_query, [id])
        return results.affectedRows === 1 ? 1 : -1
    }
    catch(err){
    console.log(err);
    return -1;
    }
    finally{
        if (connection){
        connection.release();
        }
    }
}

// data functions for comments
async function getComments(post_id){
    let connection;
    try{
        connection = await connPool.getConnection();
        const sql_query = `
            SELECT * FROM comments
            WHERE post_id = ?
            ORDER BY id
            DESC;
        `
        const [results] = await connection.execute(sql_query, [post_id]);
        return results;
    }
    catch(err){
        console.log(err);
        return null;
    }
    finally{
        if (connection){
            connection.release();
        }
    }
}

async function getComment(id){
    let connection;
    try{
        connection = await connPool.getConnection();
        const sql_query = `
            SELECT * FROM comments
            where id = ?;`
        const [comment] = await connection.execute(sql_query, [id]);
        return comment
    }
    catch(err){
        console.log(err)
        return null;
    }
    finally{
        if (connection){
            connection.release();
        }
    }
}

async function addComment(data){
    let connection;
    const post_id = data.post_id;
    const comment_name = data.comment_name;
    const comment_text = data.comment_text;
    try{
        connection = await connPool.getConnection();
        const sql_query = `
            INSERT INTO comments
            (post_id, comment_name, comment_text)
            VALUES
            (?, ?, ?);
        `
        const [results] = await connection.execute(sql_query, [post_id, comment_name, comment_text]);
        return results.affectedRows === 1 ? 1 : -1;
    }
    catch(err){
        console.log(err);
        return -1;
    }
    finally{
        if (connection){
            connection.release();
        }
    }
}

async function deleteComment(id){
    let connection;
    try{
        connection = await connPool.getConnection()
        const sql_query = `
            DELETE FROM comments
            WHERE id = ?;
        `
        const [results] = await connection.execute(sql_query, [id]);
        return results.affectedRows === 1 ? 1 : -1
    }
    catch(err){
        console.log(err);
        return -1;
    }
    finally{
        if (connection){
        connection.release();
        }
    }
}

async function getCollectionPosts(offset){
    let connection;
    try{
        connection = await connPool.getConnection()
        const sql_query = `
            SELECT * FROM blogPosts
            ORDER BY pub_date 
            DESC
            LIMIT 5 OFFSET ${Number(offset)};
        `
        const [posts] = await connection.execute(sql_query)
        return posts;
    }
    catch(err){
        console.log(err)
        return null;
    }
    finally{
        if (connection){
            connection.release();
        }
    }
}

module.exports = {
    getPosts,
    getPost,
    addPost,
    updatePost,
    deletePost,
    getComments,
    getComment,
    addComment, 
    deleteComment,
    getCollectionPosts
}