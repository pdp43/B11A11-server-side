const express = require('express');
const cors = require('cors');
require('dotenv').config()
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


const app = express();
const port = process.env.PORT || 3000

app.use(cors())
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.mtqkgun.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    //await client.connect();


    const courseCollection = client.db("courseDB").collection('courses')
    const enrolledCollection = client.db("courseDB").collection('enrolledCourse')


    app.get('/courses', async (req, res) => {
      const result = await courseCollection.find().toArray();
      res.send(result);
    })
    app.get('/populerCourses', async (req, res) => {
      const result = await courseCollection.find().sort({enrollment: -1 }).toArray();
      res.send(result);
    })
    app.get('/latestCourses', async (req, res) => {
      const result = await courseCollection.find().sort({ _id: -1 }).toArray();
      res.send(result);
    })

    app.get('/courses/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await courseCollection.findOne(query);
      res.send(result);
    })

    app.post('/courses', async (req, res) => {

      const newPlant = req.body;
      const result = courseCollection.insertOne(newPlant)
      res.send(result)
    })

    app.put('/courses/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const option = { upsert: true }
      const updatedPlant = req.body;
      const updatedDoc = {
        $set: updatedPlant
      }
      const result = await courseCollection.updateOne(filter, updatedDoc, option)
      res.send(result);
    })

    app.patch("/courses/:id", async (req, res) => {
      const id = req.params.id;
      const { enrollment, seat } = req.body;

      const result = await courseCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            enrollment,
            seat,
          },
        }
      );

      res.send(result);
      
    });

    app.delete('/courses/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await courseCollection.deleteOne(query);
      res.send(result);
    })



    //********************************* */

       app.get('/enrolled', async (req, res) => {
      const result = await enrolledCollection.find().toArray();
      res.send(result);
    })

       app.post('/enrolled', async (req, res) => {

      const enrolled = req.body;
      const result = enrolledCollection.insertOne(enrolled)
      res.send(result)
    })
        app.delete('/enrolled/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await enrolledCollection.deleteOne(query);
      res.send(result);
    })

    app.patch("/enrolled/:id", async (req, res) => {
      const id = req.params.id;
      const { email } = req.body;

      const result = await enrolledCollection.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            email,
          },
        }
      );

       res.send(result);
      
    });



    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {


  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Plant website is running')
})

app.listen(port, () => {
  console.log(`Plant server is running on port ${port}`)
})