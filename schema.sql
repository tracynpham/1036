-- command for creating posts table
CREATE table blogPosts(
    id INTEGER PRIMARY KEY,
    title VARCHAR(300) NOT NULL, -- based the length off of max char for reddit post title
    pub_date DATETIME NOT NULL,
    post_text TEXT NOT NULL -- NEED TO UPDATE ON SQL TABLE
    -- post_image 
);

-- commands i created for inserting blog posts

-- test blog post
INSERT INTO blogPosts
    (title, pub_date, post_text)
    VALUES
    ('Hello World!', NOW(), 'I''m Luka!');
-- reset auto increment
ALTER TABLE blogPosts AUTO_INCREMENT = 1;

-- command for creating comments table
CREATE table comments(
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    post_id INTEGER NOT NULL,
    comment_name VARCHAR(64) NOT NULL,
    comment_text TEXT NOT NULL,
    FOREIGN KEY (post_id) REFERENCES blogPosts(id)
)

-- test comment 
insert into comments (post_id, comment_name, comment_text) VALUES (6, 'luka', 'wow i love these songs!');