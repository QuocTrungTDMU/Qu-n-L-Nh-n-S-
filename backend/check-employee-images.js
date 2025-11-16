import mongoose from "mongoose";

async function checkEmployeeImages() {
  await mongoose.connect("mongodb://localhost:27017/quanly_nhansu");
  console.log("✅ Connected to MongoDB\n");

  // Get employees in a group
  const chiTietNhoms = await mongoose.connection.db
    .collection("chitietnhoms")
    .find({ nhom_id: { $exists: true } })
    .limit(5)
    .toArray();

  console.log(`📋 Found ${chiTietNhoms.length} chi_tiet_nhom records\n`);

  for (const ct of chiTietNhoms) {
    console.log("ChiTietNhom:", ct._id);
    console.log("  nhan_vien_id:", ct.nhan_vien_id);

    // Get employee details
    const employee = await mongoose.connection.db
      .collection("nhanviens")
      .findOne({ _id: ct.nhan_vien_id });

    if (employee) {
      console.log("  Employee found:");
      console.log("    - ma_nv:", employee.ma_nv);
      console.log("    - ten_nv:", employee.ten_nv);
      console.log("    - hinh_anh:", employee.hinh_anh || "MISSING!");
      console.log("    - All fields:", Object.keys(employee));
    } else {
      console.log("  ❌ Employee not found!");
    }
    console.log("");
  }

  process.exit(0);
}

checkEmployeeImages();
