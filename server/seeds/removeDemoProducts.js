// One-off cleanup script. Run once with:
//   cd server
//   node seeds/removeDemoProducts.js
//
// Permanently (hard) deletes only the old seed-script demo products —
// identified by their Wikimedia Commons placeholder photo URL and a null
// cloudinary_public_id, which is the exact fingerprint the old seed.js used
// and nothing added through the admin panel will ever match (uploaded
// products get a real Cloudinary URL + cloudinary_public_id).
//
// This does NOT touch the deactivate/soft-delete system for any other
// product — it only removes documents matching that specific fingerprint.
//
// It also does NOT delete old orders/reviews that reference these demo
// products. Those will keep working, but historical line items pointing at
// a deleted product will show a blank product name/image. If you want those
// cleaned up too, ask and a follow-up script can do that.

require("dotenv").config({
  path: require("path").join(__dirname, "..", ".env"),
});

const { connectDB } = require("../src/config/db");
const { Product } = require("../src/models");

async function main() {
  await connectDB();

  const filter = {
    image_url: { $regex: "^https://commons\\.wikimedia\\.org/" },
    cloudinary_public_id: null,
  };

  const matches = await Product.find(filter).select("name image_url").lean();

  if (matches.length === 0) {
    console.log("No seed demo products found (nothing to delete). Your DB is already clean.");
    process.exit(0);
  }

  console.log(`Found ${matches.length} demo product(s) to permanently delete:`);
  matches.forEach((p) => console.log(`  - ${p.name}`));

  const result = await Product.deleteMany(filter);
  console.log(`✅ Permanently deleted ${result.deletedCount} demo product(s).`);
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Cleanup failed:", err);
  process.exitCode = 1;
});
