const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion } = require("mongodb");
require('dotenv').config()
const app = express();

app.use(cors());
app.use(express.json());
const PORT = 3000;

const DB_USERNAME = process.env.DB_USERNAME;
const DB_PASSWORD = process.env.DB_PASSWORD;


const uri = `mongodb+srv://${DB_USERNAME}:${DB_PASSWORD}@cluster0.fc5kt4o.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("3d-model-hub");
    const modelsCollection = db.collection('models')



    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.status(200).send("Server is running fine!");
});

app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});
