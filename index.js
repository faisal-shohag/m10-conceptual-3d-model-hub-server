const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

// firebase admin sdk
const admin = require("firebase-admin");

const serviceAccount = require("./service_key.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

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

const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization;
  // console.log(token)

  if (!token) {
    return res
      .status(401)
      .send({
        sucess: false,
        message: "unauthorized access. Token is not found!",
      });
  }
  try {
    await admin.auth().verifyIdToken(token);
    next();
  } catch (error) {
    return res
      .status(401)
      .send({ sucess: false, message: "unauthorized access" });
  }
};

async function run() {
  try {
    // await client.connect();

    const db = client.db("m10_db");
    const modelsCollection = db.collection("models");
    const usersCollection = db.collection("users");
    const downloadsCollection = db.collection("downloads");

    // users
    app.post("/users", async (req, res) => {
      const user = req.body;
      try {
        const result = await usersCollection.insertOne(user);

        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.get("/users", async (req, res) => {
      try {
        const result = await usersCollection.find().toArray();
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    // models
    app.get("/models", async (req, res) => {
      try {
        const result = await modelsCollection.find().toArray();
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.get("/models/:id", verifyToken, async (req, res) => {
      const { id } = req.params;

      try {
        const result = await modelsCollection.findOne({
          _id: new ObjectId(id),
        });
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.get("/my-models/:email", verifyToken, async (req, res) => {
      const { email } = req.params;
      try {
        const result = await modelsCollection
          .find({ created_by: email })
          .toArray();
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.get("/recent-models", async (req, res) => {
      try {
        const result = await modelsCollection
          .find()
          .sort({ created_at: "asc" })
          .limit(6)
          .toArray();
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.post("/models", verifyToken, async (req, res) => {
      const data = req.body;
      try {
        const result = await modelsCollection.insertOne(data);
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.put("/models/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const data = req.body;
      const filter = { _id: new ObjectId(id) };
      const update = {
        $set: data,
      };

      try {
        const result = await modelsCollection.updateOne(filter, update);
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.put("/download/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      const data = req.body;

      const filter = { _id: new ObjectId(id) };
      const update = {
        $inc: {
          downloads: 1,
        },
      };
      try {
        const result = await modelsCollection.updateOne(filter, update);
        const download = await downloadsCollection.insertOne(data);
        res.send({
          success: true,
          result,
          downloadResult: download,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.get('/my-downloads', verifyToken, async(req, res) => {
      const email = req.query.email
      try {
        const result = await downloadsCollection.find({downloadedBy: email}).toArray()
         res.send({
          success: true,
          result
        });
      } catch (error) {
        console.log(error)
         res.status(500).send({
          success: false,
          error: error.message,
        });
      }

    })

    app.delete("/models/:id", verifyToken, async (req, res) => {
      const { id } = req.params;
      try {
        const result = await modelsCollection.deleteOne({
          _id: new ObjectId(id),
        });
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    // search
    app.get("/search", async (req, res) => {
      const search_text = req.query.text;

      try {
        const result = await modelsCollection
          .find({ name: { $regex: search_text, $options: "i" } })
          .toArray();
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    app.get("/filter-by-category", async (req, res) => {
      const category  = req.query.category;
      try {
        const result = await modelsCollection
          .find({ category: category })
          .toArray();
        res.send({
          success: true,
          result,
        });
      } catch (error) {
        res.status(500).send({
          success: false,
          error: error.message,
        });
      }
    });

    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.status(200).send("Server is running fine!");
});

app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});
