const admin = require("firebase-admin");
const fs = require("fs");
const csv = require("csv-parser");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
 
const db = admin.firestore();

function generateProductId() {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
}

const products = [];

fs.createReadStream("products.csv")
  .pipe(csv())
  .on("data", (row) => products.push(row))
  .on("end", async () => {

    for (const row of products) {

      const product = {
        productId: generateProductId(),
        title: row.title,
        description: row.description,
        brand: row.brand,
        category: row.category,
        price: Number(row.price),
        images: [row.imageUrl],

        variations: [
          {
            color: row.color,
            size: row.size || null,
            stock: Number(row.stock)
          }
        ],

        createdAt: admin.firestore.FieldValue.serverTimestamp()
      };

      await db.collection("products").add(product);

      console.log("Uploaded:", row.title);
    }

    console.log("All products uploaded!");
  });