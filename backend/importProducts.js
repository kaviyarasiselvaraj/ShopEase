
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const db = require("./config/db");

// Read existing frontend products
const productsFile = path.join(
  __dirname,
  "../frontend/src/products.js"
);

let source = fs.readFileSync(productsFile, "utf8");

// Remove ES module export
source = source.replace(
  /export\s+default\s+products\s*;?/,
  ""
);

// Read products array
const products = vm.runInNewContext(
  source + "\nproducts;"
);

console.log(`Found ${products.length} products.`);

const sql = `
  INSERT INTO products (
    id, name, category, subCategory, price,
    oldPrice, rating, image, description,
    colors, sizes, stock, tag
  )
  VALUES ?
  ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    category = VALUES(category),
    subCategory = VALUES(subCategory),
    price = VALUES(price),
    oldPrice = VALUES(oldPrice),
    rating = VALUES(rating),
    image = VALUES(image),
    description = VALUES(description),
    colors = VALUES(colors),
    sizes = VALUES(sizes),
    stock = VALUES(stock),
    tag = VALUES(tag)
`;

const values = products.map((p) => [
  p.id,
  p.name,
  p.category,
  p.subCategory || null,
  p.price,
  p.oldPrice || null,
  p.rating || 0,
  p.image || null,
  p.description || null,
  JSON.stringify(p.colors || []),
  JSON.stringify(p.sizes || []),
  p.stock || 0,
  p.tag || null
]);

db.query(sql, [values], (err) => {
  if (err) {
    console.error("Product Import Failed:", err.message);
  } else {
    console.log("Successfully imported all products!");
    console.log(`Total products imported: ${products.length}`);
  }

  db.end();
});
