import express from 'express';
import dotenv from 'dotenv';
import connectMongoDB from "./db/connectDB.js";
import commentsRoutes from './routes/comments.routes.js';

const app = express()
const port = 3000
dotenv.config();
app.use(express.json());

app.use(commentsRoutes);

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    connectMongoDB();
    console.log(`http://localhost:${port}`)
})