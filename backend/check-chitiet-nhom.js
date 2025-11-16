import mongoose from "mongoose";

async function checkChiTietNhom() {
  // Connect to MongoDB
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB");
  try {
    console.log("\n🔍 Checking chi_tiet_nhom collection...\n");

    // Get raw data from collection
    const chiTietNhoms = await mongoose.connection.db
      .collection("chitietnhoms")
      .find({})
      .limit(10)
      .toArray();

    console.log(
      `Found ${chiTietNhoms.length} records in chitietnhoms collection\n`
    );

    if (chiTietNhoms.length > 0) {
      console.log("📋 Sample data (first 5 records):");
      chiTietNhoms.slice(0, 5).forEach((item, index) => {
        console.log(`\n${index + 1}. Document:`, JSON.stringify(item, null, 2));
      });
    } else {
      console.log("⚠️  No data found in chitietnhoms collection!");
    }

    // Count total
    const total = await mongoose.connection.db
      .collection("chitietnhoms")
      .countDocuments({});

    console.log(`\n📊 Total records: ${total}`);

    // Check if using ma_nhom or nhom_id
    const withMaNhom = await mongoose.connection.db
      .collection("chitietnhoms")
      .countDocuments({ ma_nhom: { $exists: true } });

    const withNhomId = await mongoose.connection.db
      .collection("chitietnhoms")
      .countDocuments({ nhom_id: { $exists: true } });

    console.log(`\n🔑 Field usage:`);
    console.log(`   - ma_nhom (old): ${withMaNhom} records`);
    console.log(`   - nhom_id (new): ${withNhomId} records`);

    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error);
    process.exit(1);
  }
}

checkChiTietNhom();
