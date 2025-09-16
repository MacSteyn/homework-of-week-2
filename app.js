const { MongoClient } = require("mongodb");

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

const stats = [
  { city: "San Juan", zip: "00926", state: "PR", income: "34781", age: "44" },
  { city: "Corona", zip: "11368", state: "NY", income: "50797", age: "32" },
  { city: "Chicago", zip: "60629", state: "IL", income: "42019", age: "31" },
  { city: "El Paso", zip: "79936", state: "TX", income: "54692", age: "31" },
  {
    city: "Los Angeles",
    zip: "90011",
    state: "CA",
    income: "36954",
    age: "28",
  },
  { city: "Norwalk", zip: "90650", state: "CA", income: "66453", age: "35" },
];

const uscensusData = [
  { city: "Pacoima", zip: "91331", state: "CA", income: "60360", age: "33" },
  { city: "Ketchikan", zip: "99950", state: "AK", income: "00000", age: "00" },
];

async function run() {
  try {
    await client.connect();
    const db = client.db("statsdb");
    console.log("✅ Connected to database 'statsdb'");

    // Insert stats into 'statistics' collection
    const statsCollection = db.collection("statistics");
    const statsResult = await statsCollection.insertMany(stats);
    console.log(
      `✅ Inserted ${statsResult.insertedCount} documents into 'statistics' collection`
    );

    // Create 'uscensus' collection
    try {
      await db.createCollection("uscensus");
      console.log("✅ Collection 'uscensus' created");
    } catch (err) {
      if (err.codeName === "NamespaceExists") {
        console.log("⚠️ Collection 'uscensus' already exists");
      } else {
        throw err;
      }
    }

    // Insert data into 'uscensus' collection
    const uscensusCollection = db.collection("uscensus");
    const censusResult = await uscensusCollection.insertMany(uscensusData);
    console.log(
      `✅ Inserted ${censusResult.insertedCount} records into 'uscensus' collection`
    );

    // Find the zip code for Corona, NY
    const coronaRecord = await uscensusCollection.findOne({
      city: "Corona",
      state: "NY",
    });
    if (coronaRecord) {
      console.log(`📍 Zip code for Corona, NY is: ${coronaRecord.zip}`);
    } else {
      console.log("❌ No record found for Corona, NY in 'uscensus' collection");
    }

    // Find income for all cities in California
    const caCities = await uscensusCollection.find({ state: "CA" }).toArray();
    if (caCities.length > 0) {
      console.log("💰 Income data for cities in California:");
      caCities.forEach((record) => {
        console.log(`- ${record.city}: $${record.income}`);
      });
    } else {
      console.log("❌ No California cities found in 'uscensus' collection");
    }

    // Update income and age for Alaska
    const updateResult = await uscensusCollection.updateOne(
      { state: "AK" },
      { $set: { income: "38910", age: "46" } }
    );
    if (updateResult.modifiedCount > 0) {
      console.log("🔄 Updated income and age for Alaska to $38910 and age 46");
    } else {
      console.log(
        "⚠️ No matching record found for Alaska or data already up to date"
      );
    }

    // Sort records in ascending order by state
    const sortedByState = await uscensusCollection
      .find()
      .sort({ state: 1 })
      .toArray();
    if (sortedByState.length > 0) {
      console.log("📊 Records sorted by state (ascending):");
      sortedByState.forEach((record) => {
        console.log(
          `- ${record.city}, ${record.state} | Zip: ${record.zip} | Income: $${record.income} | Age: ${record.age}`
        );
      });
    } else {
      console.log("❌ No records found in 'uscensus' collection to sort");
    }
  } catch (err) {
    console.error("❌ Error:", err);
  } finally {
    await client.close();
    console.log("🔒 Connection closed");
  }
}

run();