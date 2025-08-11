-- USE kondaji_chivda;
-- CREATE TABLE products (
-- 	id INT AUTO_INCREMENT PRIMARY KEY,
--     name VARCHAR(100) NOT NULL,
--     slug VARCHAR(100) NOT NULL UNIQUE,
--     category_key VARCHAR(50) NOT NULL,
--     price DECIMAL(8,2) NOT NULL,
--     weight VARCHAR(20) NOT NULL,
--     short_desc VARCHAR(150) NOT NULL,
--     long_desc TEXT NOT NULL,
--     main_image VARCHAR(255) NOT NULL,
--     thumbnail_image JSON NOT NULL,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );
-- INSERT INTO products
-- 	(name, slug, category_key, price, weight, short_desc, long_desc, main_image, thumbnail_image)
-- VALUES
-- 	('Kondaji Chivda', 'kondaji-chivda', 'kondaji-chivda', 245.00, '250g', 'Authentic Spicy & Crunchy Snack | Traditional Maharashtra Poha Chivda | Tea-Time Snack | Namkeen Mixture with Peanuts, Spices & Curry Leaves (500g)', 'Kondaji Classic Chivda is a timeless favorite that captures the authentic essence of traditional Maharashtrian snacking. Made with thin, roasted poha and a savory blend of peanuts, curry leaves, green chilies, and signature spices, this chivda delivers a balanced medium spice level that appeals to all palates. Whether you’re looking for a reliable tea-time snack, a munch during work breaks, or a light festive treat, this chivda fits every occasion. It is roasted, not fried, ensuring a lighter, healthier option without compromising on flavor. Packed hygienically to preserve crunch and freshness, Kondaji Classic Chivda is a staple in every Indian household.', 'kondajichivda.png',
-- 		JSON_ARRAY('kondajichivda.png', 'kondajichivdaback.png', 'kondajichivdaboth.png', 'kondajichivdaing.png')
-- 	);

-- INSERT INTO products
-- 	(name, slug, category_key, price, weight, short_desc, long_desc, main_image, thumbnail_image)
-- VALUES
-- 	('Makhmal Chivda', 'makhmal-chivda', 'makhmal-chivda', 280.00, '250g', 'Premium Velvety Poha Snack | Mildly Sweet & Spiced | With Cashews & Raisins | Light & Crunchy | Ideal Tea-Time Snack (500g)', 'Makhmal Chivda is a luxurious Maharashtrian snack that lives up to its name – makhmal meaning velvet. This chivda is crafted using thin, lightly roasted poha combined with premium ingredients like cashews, raisins, and a subtle touch of aromatic spices. Unlike heavy or oily mixtures, it delivers a smooth, melt-in-the-mouth experience with every bite. It’s the perfect tea-time snack for those who prefer a mild, non-spicy flavor profile. Ideal for fasting, gifting, or regular snacking, Makhmal Chivda is both light and satisfying, offering rich texture without the guilt. Hygienically packed to preserve freshness and crunch.', 'makhmalchivda.png',
-- 		JSON_ARRAY('makhmalchivda.png', 'makhmalchivdaback.png', 'makhmalchivdaboth.png', 'makhmalchivdaing.png')
-- 	);
    
-- INSERT INTO products
-- 	(name, slug, category_key, price, weight, short_desc, long_desc, main_image, thumbnail_image)
-- VALUES
-- 	('Maka Chivda', 'maka-chivda', 'maka-chivda', 265.00, '200g', 'Crispy Cornflakes Mixture | Bold & Flavorful | Spiced Corn Chivda | Gluten-Free | Travel-Friendly Snack (500g)', 'Makka Chivda is a delicious and crispy snack made from roasted cornflakes, blended with peanuts, curry leaves, and mild spices to create a perfect balance of taste and texture. This traditional Maharashtrian namkeen is known for its crunchiness and spicy-sweet flavor, making it a favorite for tea-time, evening snacking, or festive celebrations. The combination of golden cornflakes with the richness of peanuts and the aroma of curry leaves provides an irresistible taste in every bite. Unlike deep-fried snacks, this Makai Chivda is light on the stomach, as it is roasted to retain its crunch while keeping it healthier than regular namkeens. The use of mild yet flavorful spices enhances the natural taste of cornflakes, making it a guilt-free snacking option. The crispiness of the cornflakes perfectly complements the nuttiness of roasted peanuts and the subtle hint of mustard seeds, sesame seeds, and green chilies, delivering a satisfying crunch with every mouthful. Ideal for those who love traditional yet nutritious snacks, Makka Chivda is perfect for enjoying with tea, coffee, or as an on-the-go munching option. This namkeen is hygienically packed to preserve its crispiness and freshness for a long time. Whether you"re hosting a gathering, traveling, or simply craving a tasty snack, this roasted cornflakes mixture is a must-have in every household. Enjoy the authentic taste of homemade-style Makka Chivda, free from artificial preservatives or additives. Perfect for gifting during festivals, serving to guests, or indulging in a crunchy and flavorful snack anytime. Treat yourself to this delicious Maharashtrian delicacy and savor the rich flavors of corn, peanuts, and aromatic spices.', 'makachivda.png',
-- 		JSON_ARRAY('makachivda.png', 'makachivdaback.png', 'makachivdaboth.png', 'makachivdaing.png')
-- 	);


-- INSERT INTO products
-- 	(name, slug, category_key, price, weight, short_desc, long_desc, main_image, thumbnail_image)
-- VALUES
-- 	('Krushna Bhel', 'krushna-bhel', 'krushna-bhel', 240.00, '250g', 'K0NDAJI Krushna Bhel | Authentic Maharashtrian Bhel Mix | Crispy & Crunchy Bhel Puri Mixture with Puff Rice, Sev, Peanuts & Spices (500g)', 'Krushna Bhel is an authentic Maharashtrian bhel mix that brings the perfect combination of crunch, spice, and tanginess in every bite. Made with premium quality puffed rice (murmura), sev, roasted peanuts, and a blend of aromatic spices, this bhel puri mixture captures the true essence of Mumbai street-style chaat. Whether enjoyed as a dry snack or mixed with tangy chutneys and fresh toppings, this bhel mix delivers a mouthwatering taste that satisfies your cravings instantly. This ready-to-eat bhel mix is prepared with carefully selected ingredients that ensure a crispy and flavorful experience. The light texture of puffed rice blends perfectly with the crunch of sev and the nuttiness of peanuts, creating a balanced and addictive chaat snack. The spice mix adds a deliciously zesty and mildly spicy kick, making it an ideal evening or tea-time snack for all age groups. Krushna Bhel is hygienically packed to retain its freshness and crispiness, ensuring that you get the best taste in every bite. It contains no artificial preservatives, making it a healthier alternative to deep-fried snacks. Enjoy it as a quick and light snack at home, in the office, or while traveling. Simply add finely chopped onions, tomatoes, green chilies, and a drizzle of tamarind and mint chutneys to transform it into a flavorful street-style bhel puri. Whether you are a chaat lover or someone looking for a light yet delicious snack, Krushna Bhel is the perfect choice. It is also an ideal gift for festivals, family gatherings, and special occasions. Experience the authentic taste of Maharashtra with this perfectly blended bhel puri mixture and enjoy a burst of flavors in every bite.', 'krushnabhel.png',
-- 		JSON_ARRAY('krushnabhel.png', 'krushnabhelback.png', 'krushnabhelboth.png', 'krushnabheling.png')
-- 	);
    
-- INSERT INTO products
-- 	(name, slug, category_key, price, weight, short_desc, long_desc, main_image, thumbnail_image)
-- VALUES
-- 	('Jain Chivda', 'jain-chivda', 'jain-chivda', 250.00, '250g', 'Jain Chivda | Nashik Special Chivda without Onion Garlic(750gm) |No artificial colour, No Flavour, No preservative', 'Jain Chivda is a light, crispy, and flavorful snack made without onion and garlic, making it the perfect choice for those following a Jain diet. This traditional Maharashtrian namkeen is prepared with thin poha (flattened rice), crunchy peanuts, curry leaves, and a mild blend of spices to create a delicious, guilt-free snacking experience. The simplicity of its ingredients enhances the natural taste, offering a delightful crunch in every bite. Crafted for those who prefer light yet tasty snacks, Jain Chivda is an ideal companion for your tea-time cravings, office munching, or even travel snacking. Unlike heavily spiced or fried snacks, this poha chivda is roasted to perfection, keeping it light on the stomach while delivering a burst of flavor. The aromatic touch of mustard seeds, sesame seeds, and dry coconut slices adds depth to its taste, making it an enjoyable namkeen for all age groups. Hygienically packed to retain its freshness and crunch, this chivda is free from artificial preservatives, making it a healthier alternative to regular fried snacks. Whether you are fasting, looking for a light evening snack, or simply want a Jain-friendly namkeen, this chivda is the perfect choice. Serve it to guests, enjoy it as a quick snack, or add it to your festive snack collection. Jain Chivda is not just a snack; it’s a delicious tradition that brings family and friends together over a shared love for crispy, wholesome flavors.', 'jainchivda.png',
-- 		JSON_ARRAY('jainchivda.png', 'jainchivdaback.png', 'jainchivdaboth.png', 'jainchivdaing.png')
-- 	);
    
-- INSERT INTO products
-- 	(name, slug, category_key, price, weight, short_desc, long_desc, main_image, thumbnail_image)
-- VALUES
-- 	('Vishal Bhel', 'vishal-bhel', 'vishal-bhel', 340.00, '1kg', 'Signature Bhel Mix | Balanced Sweet & Spicy Taste | Nashik Street Style | Perfect for Chaat Lovers | Ready-to-Eat (400g)', 'Vishal Bhel offers a classic street-style bhel mixture that combines puffed rice, sev, murmura, and a delightful balance of spicy, sweet, and tangy notes. It’s a ready-to-mix snack that brings the taste of your favorite roadside bhel right to your home. Customize it with chutneys, onions, or lemon juice to suit your palate. Whether you"re entertaining guests or enjoying solo snack time, Vishal Bhel delivers consistent crunch and flavor in every bite. Hygienically packed and made from quality ingredients to ensure taste, safety, and satisfaction.', 'vishalbhel.png',
-- 		JSON_ARRAY('vishalbhel.png', 'vishalbhelback.png', 'vishalbhelboth.png', 'vishalbheling.png')
-- 	);

-- ALTER TABLE products CHANGE COLUMN thumbnail_image thumbnails JSON;

-- DESCRIBE products;
-- SELECT id, thumbnails FROM products;
-- SELECT id, thumbnails, HEX(thumbnails) FROM products;

-- ADDED STOCKS TO THE PRODUCT----------------------------------------------------------------------------------------------------------
-- ALTER TABLE products 
--   ADD COLUMN stock INT NOT NULL DEFAULT 0;

-- UPDATE products 
--    SET stock = 100 
--  WHERE id BETWEEN 1 AND 100;  -- adjust as needed


-- CREATE TABLE reviews(
-- 	id INT AUTO_INCREMENT PRIMARY KEY,
--     product_id INT NOT NULL,
--     reviewer_name VARCHAR(100) NOT NULL,
--     rating INT NOT NULL CHECK(rating BETWEEN 1 AND 5),
--     message TEXT,
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
--     );


-- ALTER TABLE reviews ADD COLUMN place VARCHAR(100) AFTER reviewer_name;

-- Review Table--------------------------------------------------------------------------------------------------------------------------------

-- INSERT INTO reviews
-- 	(product_id, reviewer_name, place, rating, message)
-- VALUES
-- 	(1, 'Ritesh Kathe', 'Nashik', 5, 'Very good packaging, and the CHIWADA was very AWESOME. CHIWADA was very SOOTHING. You should at least TASTE it once.'),
-- 	(1, 'Vishal Chokhani', 'Nashik', 5, 'Excellent product & taste.');

-- INSERT INTO reviews
-- 	(product_id, reviewer_name, place, rating, message)
-- VALUES
-- 	(2, 'Padmaja Sane', 'Pune', 5, 'Nice product'),
-- 	(2, 'Nilesh Sonwane', 'Mhasla', 4, 'Good quality taste is good slightly oily. Good packing need zip lock packing');

-- INSERT INTO reviews
-- 	(product_id, reviewer_name, place, rating, message)
-- VALUES
-- 	(3, 'Nilesh Sonwane', 'Mumbai', 5, 'Good quality, taste is good slightly oily. Good packing need zip lock packing'),
-- 	(3, 'Harshada Patil', 'Nashik', 5, 'Best one. It directly comes from Nashik. Like dude, don"t even give a second thought, just get this chivda. Cashews and peanuts are in every bite you gonna have. Crispy and tasty. Get it, get it.');


-- INSERT INTO reviews
-- 	(product_id, reviewer_name, place, rating, message)
-- VALUES
-- 	(4, 'Darshan Patil', 'Nashik', 5, 'This bhel mix offers the perfect combination of crunch and spice, making it an ideal tea-time or evening snack. The light and crispy texture, along with a tangy flavor, has been appreciated by customers.');

-- INSERT INTO reviews 
-- 	(product_id, reviewer_name, place, rating, message)
-- VALUES
-- 	(5, 'Rahul Kulkarni', 'Nashik', 5, 'Excellent taste ordered 2nd time in 3 months'),
-- 	(5, 'Ashok Pandya', 'Nashik', 4, 'Best product. One of the oldest company in Nashik for chivada. A very good taste.');

-- INSERT INTO reviews
-- 	(product_id, reviewer_name, place, rating, message)
-- VALUES
-- 	(6, 'Hemant Sanghvi', 'Mumbai', 5,'Terrific. Excellent.'),
-- 	(6, 'Abhijit Pathak ', 'Nashik', 5, 'Classy product. Nice taste.');

-- ALTER TABLE reviews ADD COLUMN email VARCHAR(255);

-- FOR DELETEING THE TESTING PART---------------------------------------------------------------------------------------------
-- DELETE FROM reviews WHERE place = 'online' AND id > 0;

-- For User authentication-----------------------------------------------------------------------------------------------------
-- CREATE TABLE users (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   uid VARCHAR(100) UNIQUE,         -- Firebase UID or generated unique ID
--   name VARCHAR(255),
--   email VARCHAR(255) UNIQUE,
--   photo TEXT,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- FOR LOGIN USERS-----------------------------------------------------------------------------------------------------------
-- ALTER TABLE users
--   ADD COLUMN password VARCHAR(255) NULL;

-- ALTER TABLE users
-- ADD COLUMN is_admin TINYINT(1) NOT NULL DEFAULT 0;

-- UPDATE users
-- SET password = '$2b$10$8L7ImsgeXUnr5kZphr36Ye2psNlaA9cJOpm83zTuw8sc1xJgDriMa', is_admin = 1
-- WHERE email = 'vrat12345678@gmail.com';


-- FOR ADD TO CART PART --------------------------------------------------------------------------------------------------------

-- CREATE TABLE cart_items (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   uid VARCHAR(100) NOT NULL,
--   product_id INT NOT NULL,
--   quantity INT DEFAULT 1,
--   added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   FOREIGN KEY (product_id) REFERENCES products(id)
-- );

-- FOR BECOME A DISTRIBUTOR------------------------------------------------------------------------------------------------------
-- CREATE TABLE distributors (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   uid VARCHAR(100) NOT NULL,
--   full_name VARCHAR(255) NOT NULL,
--   email VARCHAR(255) NOT NULL,
--   phone_number VARCHAR(20) NOT NULL,
--   company_name VARCHAR(255) NOT NULL,
--   business_type ENUM('retailer','wholesaler','online-store','distributor','other') NOT NULL,
--   business_address TEXT NOT NULL,
--   experience ENUM('0-1','1-3','3-5','5+') NOT NULL,
--   currently_distributing ENUM('yes','no') NOT NULL,
--   additional_info TEXT,
--   submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   FOREIGN KEY (uid) REFERENCES users(uid)
-- );

-- ALTER TABLE distributors
-- ADD COLUMN status ENUM('Pending','Approved','Denied') NOT NULL DEFAULT 'Pending';

-- ALTER TABLE distributors
-- MODIFY COLUMN status ENUM('Pending','Approved','Denied') NOT NULL DEFAULT 'Pending'
-- AFTER additional_info;


-- FOR CHECKOUT ADDRESS------------------------------------------------------------------------------------------------------------

-- CREATE TABLE addresses (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   uid VARCHAR(100)    NOT NULL,
--   label VARCHAR(50)   NOT NULL,     
--   fullname VARCHAR(255) NOT NULL,
--   phone VARCHAR(30)    NOT NULL,
--   flat VARCHAR(255)    NOT NULL,
--   area VARCHAR(255)    NOT NULL,
--   landmark VARCHAR(255) NOT NULL,
--   pincode VARCHAR(10)  NOT NULL,
--   city VARCHAR(100)    NOT NULL,
--   state VARCHAR(100)   NOT NULL,
--   country VARCHAR(100) NOT NULL,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   FOREIGN KEY(uid) REFERENCES users(uid)
-- );

-- FOR ORDERS--------------------------------------------------------------------------------------------------------------

-- CREATE TABLE orders (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   uid VARCHAR(100) NOT NULL,
--   address_id INT   NOT NULL,
--   total DECIMAL(10,2) NOT NULL,
--   status VARCHAR(30) DEFAULT 'Pending',
--   placed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   FOREIGN KEY(uid)       REFERENCES users(uid),
--   FOREIGN KEY(address_id) REFERENCES addresses(id)
-- );

-- ALTER TABLE orders
--   ADD COLUMN cancel_reason TEXT NULL,
--   ADD COLUMN cancelled_at TIMESTAMP NULL;

-- FOR ORDER_ITEMS----------------------------------------------------------------------------------------------------------

-- CREATE TABLE order_items (
--   id INT AUTO_INCREMENT PRIMARY KEY,
--   order_id   INT NOT NULL,
--   product_id INT NOT NULL,
--   quantity   INT NOT NULL,
--   price      DECIMAL(10,2) NOT NULL,
--   FOREIGN KEY(order_id)   REFERENCES orders(id),
--   FOREIGN KEY(product_id) REFERENCES products(id)
-- );

-- DELETING ALL THE ORDERS ITEMS----------------------------------------------------------------------------------------------------
-- DELETE FROM order_items
-- WHERE order_id IN (
--     SELECT id FROM orders WHERE uid = '104272270391536963144'
-- );

-- FOR CREATING CONTACT PAGE FORM---------------------------------------------------------------------------------------------------
-- CREATE TABLE contacts (
--   id          INT AUTO_INCREMENT PRIMARY KEY,
--   fullname    VARCHAR(255)    NOT NULL,
--   email       VARCHAR(255)    NOT NULL,
--   phone       VARCHAR(30),
--   subject     VARCHAR(100),
--   message     TEXT            NOT NULL,
--   created_at  TIMESTAMP       DEFAULT CURRENT_TIMESTAMP
-- );



SELECT * FROM orders;







