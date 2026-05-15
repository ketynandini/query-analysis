const mongoose = require("mongoose");

// ===============================
// CONNECT TO MONGODB
// ===============================
mongoose
  .connect("mongodb://127.0.0.1:27017/query_analysis_demo")
  .then(() => {
    console.log("✅ Connected to MongoDB");
    run();
  })
  .catch((err) => console.error("❌ Connection error:", err));

// ===============================
// SCHEMA & MODEL
// ===============================
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, required: true },
});

const Product = mongoose.model("Product", productSchema);

// ===============================
// INSERT SAMPLE DATA
// ===============================
const insertSampleData = async () => {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany([
      { name: "Laptop Pro", category: "Electronics", price: 1200, stock: 50 },
      {
        name: "Wireless Mouse",
        category: "Electronics",
        price: 25,
        stock: 200,
      },
      { name: "Keyboard RGB", category: "Electronics", price: 75, stock: 150 },
      { name: "Monitor 4K", category: "Electronics", price: 450, stock: 30 },
      { name: "USB Hub", category: "Electronics", price: 35, stock: 180 },
      { name: "Running Shoes", category: "Sports", price: 90, stock: 100 },
      { name: "Yoga Mat", category: "Sports", price: 30, stock: 120 },
      { name: "Dumbbells Set", category: "Sports", price: 60, stock: 80 },
      { name: "Water Bottle", category: "Sports", price: 15, stock: 300 },
      { name: "Resistance Band", category: "Sports", price: 20, stock: 250 },
      { name: "Novel Fiction", category: "Books", price: 12, stock: 400 },
      { name: "Cookbook", category: "Books", price: 18, stock: 350 },
      { name: "Science Book", category: "Books", price: 22, stock: 280 },
      { name: "History Atlas", category: "Books", price: 35, stock: 150 },
      { name: "Python Guide", category: "Books", price: 40, stock: 200 },
      { name: "Coffee Maker", category: "Kitchen", price: 55, stock: 90 },
      { name: "Blender Pro", category: "Kitchen", price: 80, stock: 70 },
      { name: "Air Fryer", category: "Kitchen", price: 120, stock: 60 },
      { name: "Rice Cooker", category: "Kitchen", price: 45, stock: 110 },
      { name: "Toaster Oven", category: "Kitchen", price: 65, stock: 85 },
      { name: "Face Cream", category: "Beauty", price: 28, stock: 220 },
      { name: "Shampoo Set", category: "Beauty", price: 22, stock: 190 },
      { name: "Perfume Gold", category: "Beauty", price: 95, stock: 75 },
      { name: "Lip Balm Pack", category: "Beauty", price: 10, stock: 500 },
      { name: "Sunscreen SPF50", category: "Beauty", price: 18, stock: 310 },
    ]);
    console.log("🌱 25 sample products inserted!");
  } else {
    console.log(`ℹ️  Data already exists (${count} records), skipping insert.`);
  }
};

// ===============================
// STEP 3: BASIC QUERY ANALYSIS
// ===============================
const analyzeBasicQuery = async () => {
  console.log("\n========== STEP 3: BASIC QUERY ==========");

  // 3.1 Basic find query
  const products = await Product.find({ category: "Electronics" });
  console.log(`\n[3.1] Find Electronics — ${products.length} results found`);

  // 3.2 explain() BEFORE index
  const explainBefore = await Product.find({ category: "Electronics" }).explain(
    "executionStats"
  );

  const statsBefore = explainBefore.executionStats;
  console.log("\n[3.2] explain() BEFORE Index:");
  console.log(
    `  stage             : ${explainBefore.queryPlanner.winningPlan.stage}`
  );
  console.log(`  totalDocsExamined : ${statsBefore.totalDocsExamined}`);
  console.log(`  totalKeysExamined : ${statsBefore.totalKeysExamined}`);
  console.log(`  executionTimeMs   : ${statsBefore.executionTimeMillis} ms`);
};

// ===============================
// STEP 4: ADD INDEX & COMPARE
// ===============================
const addIndexAndCompare = async () => {
  console.log("\n========== STEP 4: INDEXING ==========");

  // 4.1 Create single index on category
  await Product.collection.createIndex({ category: 1 });
  console.log("\n[4.1] Index created on: category");

  // 4.2 explain() AFTER index
  const explainAfter = await Product.find({ category: "Electronics" }).explain(
    "executionStats"
  );

  const statsAfter = explainAfter.executionStats;
  console.log("\n[4.2] explain() AFTER Single Index:");
  console.log(
    `  stage             : ${explainAfter.queryPlanner.winningPlan.stage}`
  );
  console.log(`  totalDocsExamined : ${statsAfter.totalDocsExamined}`);
  console.log(`  totalKeysExamined : ${statsAfter.totalKeysExamined}`);
  console.log(`  executionTimeMs   : ${statsAfter.executionTimeMillis} ms`);
};

// ===============================
// STEP 5: ADVANCED QUERY ANALYSIS
// ===============================
const advancedAnalysis = async () => {
  console.log("\n========== STEP 5: ADVANCED ANALYSIS ==========");

  // 5.1 Sorting query
  const explainSort = await Product.find({ category: "Electronics" })
    .sort({ price: 1 })
    .explain("executionStats");

  const statsSort = explainSort.executionStats;
  console.log("\n[5.1] Sorting by price (with single index on category):");
  console.log(
    `  stage             : ${explainSort.queryPlanner.winningPlan.stage}`
  );
  console.log(`  totalDocsExamined : ${statsSort.totalDocsExamined}`);
  console.log(`  executionTimeMs   : ${statsSort.executionTimeMillis} ms`);

  // 5.2 Compound index
  await Product.collection.createIndex({ category: 1, price: 1 });
  console.log("\n[5.2] Compound Index created on: category + price");

  const explainCompound = await Product.find({ category: "Electronics" })
    .sort({ price: 1 })
    .explain("executionStats");

  const statsCompound = explainCompound.executionStats;
  console.log("\n[5.2] Query with Compound Index (category + price):");
  console.log(
    `  stage             : ${explainCompound.queryPlanner.winningPlan.stage}`
  );
  console.log(`  totalDocsExamined : ${statsCompound.totalDocsExamined}`);
  console.log(`  totalKeysExamined : ${statsCompound.totalKeysExamined}`);
  console.log(`  executionTimeMs   : ${statsCompound.executionTimeMillis} ms`);
};

// ===============================
// STEP 6: FINAL COMPARISON
// ===============================
const finalComparison = async () => {
  console.log("\n========== STEP 6: FINAL COMPARISON ==========");

  // Drop indexes first for clean comparison
  await Product.collection.dropIndexes();
  console.log("🗑️  All indexes dropped for clean comparison\n");

  // Without index
  const explainNoIndex = await Product.find({
    category: "Electronics",
  }).explain("executionStats");
  const noIndex = explainNoIndex.executionStats;

  // Single index
  await Product.collection.createIndex({ category: 1 });
  const explainSingle = await Product.find({ category: "Electronics" }).explain(
    "executionStats"
  );
  const singleIndex = explainSingle.executionStats;

  // Compound index
  await Product.collection.createIndex({ category: 1, price: 1 });
  const explainCompound = await Product.find({ category: "Electronics" })
    .sort({ price: 1 })
    .explain("executionStats");
  const compoundIndex = explainCompound.executionStats;

  console.log("📊 FINAL COMPARISON TABLE:");
  console.log("─".repeat(65));
  console.log(
    "Scenario".padEnd(20),
    "Stage".padEnd(12),
    "DocsExamined".padEnd(15),
    "TimeMs"
  );
  console.log("─".repeat(65));
  console.log(
    "No Index".padEnd(20),
    String(explainNoIndex.queryPlanner.winningPlan.stage).padEnd(12),
    String(noIndex.totalDocsExamined).padEnd(15),
    noIndex.executionTimeMillis + " ms"
  );
  console.log(
    "Single Index".padEnd(20),
    String(explainSingle.queryPlanner.winningPlan.stage).padEnd(12),
    String(singleIndex.totalDocsExamined).padEnd(15),
    singleIndex.executionTimeMillis + " ms"
  );
  console.log(
    "Compound Index".padEnd(20),
    String(explainCompound.queryPlanner.winningPlan.stage).padEnd(12),
    String(compoundIndex.totalDocsExamined).padEnd(15),
    compoundIndex.executionTimeMillis + " ms"
  );
  console.log("─".repeat(65));

  console.log("\n✅ Conclusion:");
  console.log("  - No Index      : COLLSCAN — examines ALL documents (slow)");
  console.log(
    "  - Single Index  : IXSCAN  — examines only matched documents (faster)"
  );
  console.log(
    "  - Compound Index: IXSCAN  — optimized for filter + sort (fastest)"
  );
};

// ===============================
// MAIN RUN FUNCTION
// ===============================
const run = async () => {
  try {
    await insertSampleData();
    await analyzeBasicQuery();
    await addIndexAndCompare();
    await advancedAnalysis();
    await finalComparison();
  } catch (err) {
    console.error("Error:", err);
  } finally {
    mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
  }
};
