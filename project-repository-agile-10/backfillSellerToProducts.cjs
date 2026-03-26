const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// SELLER TO LINK ALL OLD PRODUCTS TO
const SELLER_UID = "ABbwM1F9fYNlqRVrycLIwG3zcCv2";
const SELLER_EMAIL = "rui@miners.com";

async function backfillProducts() {
  try {
    const snapshot = await db.collection("products").get();

    if (snapshot.empty) {
      console.log("No products found.");
      return;
    }

    let updatedCount = 0;
    let batch = db.batch();
    let operations = 0;

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();

      const missingSellerId = !data.sellerId;
      const missingSellerEmail = !data.sellerEmail;

      if (missingSellerId || missingSellerEmail) {
        batch.update(docSnap.ref, {
          sellerId: SELLER_UID,
          sellerEmail: SELLER_EMAIL,
        });

        updatedCount++;
        operations++;

        if (operations === 450) {
          await batch.commit();
          batch = db.batch();
          operations = 0;
        }
      }
    }

    if (operations > 0) {
      await batch.commit();
    }

    console.log(`Updated ${updatedCount} products.`);
  } catch (error) {
    console.error("Error updating products:", error);
  }
}

backfillProducts();