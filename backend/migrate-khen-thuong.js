import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const migrateKhenThuong = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected");

    const db = mongoose.connection.db;
    const collection = db.collection("khenthuongkyluats");

    const oldRecords = await collection
      .find({
        loai_id: { $exists: true },
        loai_khen_thuong_id: { $exists: false },
      })
      .toArray();

    console.log(
      `\n📊 Found ${oldRecords.length} old format records to migrate`
    );

    if (oldRecords.length === 0) {
      console.log("✅ No migration needed!");
      process.exit(0);
    }

    let successCount = 0;
    let errorCount = 0;

    for (const record of oldRecords) {
      try {
        const updateData = {
          loai_khen_thuong_id: record.loai_id,
          ma_khen_thuong: "MKT" + Date.now() + Math.floor(Math.random() * 1000),
          so_quyet_dinh: record.hinh_thuc
            ? `QD${record.hinh_thuc}/2019`
            : "QD001/2019",
          ngay_quyet_dinh: record.ngay_tao || new Date("2019-10-01"),
          ten_khen_thuong: "Khen thưởng nhân viên",
          so_tien: 0,
          mo_ta: record.ghi_chu || "",
          nguoi_tao_id: null,
          nguoi_sua_id: null,
        };

        await collection.updateOne(
          { _id: record._id },
          {
            $set: updateData,
            $unset: { loai_id: "" },
          }
        );

        successCount++;
        console.log(`✅ Migrated: ${record._id}`);
      } catch (error) {
        errorCount++;
        console.error(`❌ Error migrating ${record._id}:`, error.message);
      }
    }

    console.log(`\n📊 Migration complete:`);
    console.log(`  ✅ Success: ${successCount}`);
    console.log(`  ❌ Errors: ${errorCount}`);

    // Verify
    const migratedCount = await collection.countDocuments({
      loai_khen_thuong_id: { $exists: true },
    });
    console.log(`\n✅ Total migrated records: ${migratedCount}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

migrateKhenThuong();
