# 💬 Live Stream Comment Moderation System

A live stream comment moderation project that processes comments with Apache Spark and Kafka, stores moderation results in MongoDB, and displays them in a web dashboard.

The project includes two separate processing approaches: **MinHash LSH** and **Bloom Filter**.

## 🎯 Project Goal

The goal of this project is to build a data processing pipeline for comments and explore two ways to compare comments with blocked content.

It also provides a dashboard where moderators can view comment statistics and review comments.

## ✨ Main Features

- Read comments from a JSONL file and send them to Kafka.
- Clean and prepare comment text with Spark Structured Streaming.
- Process comments using either LSH or a Bloom Filter.
- Save processed comments and moderation status in MongoDB.
- Display comment statistics and moderation results in a React dashboard.
- Allow a moderator to block a comment through the backend API.

## 🧰 Technologies

| Part | Technologies |
|---|---|
| Data processing | Scala, Apache Spark, Spark MLlib |
| Message streaming | Apache Kafka |
| Database | MongoDB |
| Backend API | Node.js, Express, Mongoose |
| Frontend | React, TypeScript, Vite |

## 🏗️ System Workflow

1. **Read comments:** Spark reads comment records from a JSONL file.
2. **Send to Kafka:** The producer sends comments to a Kafka topic as JSON messages.
3. **Prepare comment text:** A Spark Streaming consumer reads comments, converts text to lowercase, removes punctuation, and normalizes spaces.
4. **Moderate comments:** A processor checks comments against blocked content using either LSH or a Bloom Filter.
5. **Save results:** The processor writes comments and their moderation status to MongoDB.
6. **Show results:** The backend API provides comment data and statistics to the dashboard.

Each input JSON object should contain these fields:

```json
{
  "user_id": "user-001",
  "username": "viewer",
  "text": "Example comment"
}
```

## 🔍 Moderation Approaches

### MinHash LSH

The LSH pipeline converts comment tokens into feature vectors and uses Spark MLlib's `MinHashLSH` to find comments similar to blocked content. The current similarity threshold is `0.65`.

### Bloom Filter

The Bloom Filter pipeline builds a probabilistic filter from normalized blocked text. It checks whether a processed comment may exist in that filter. The current configuration uses an expected item count of `1000` and a false-positive probability of `1%`.

The two approaches are implemented in separate folders. This repository does not include benchmark results comparing their performance.

## 🖥️ Dashboard and Backend

The React dashboard includes:

- **Dashboard:** Shows comment counts, blocked comment counts, block rate, and recent blocked comments.
- **Comments:** Lists comments and provides search and status filters.
- **Settings:** Includes account and appearance settings.
- **Login:** Sends login requests to the backend.

The Express backend provides these routes:

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/login` | Checks user credentials and returns a JWT. |
| `GET` | `/stats` | Returns comment and moderation statistics. |
| `GET` | `/comments` | Returns comments grouped by moderation status. |
| `POST` | `/block-comment` | Blocks a selected comment and adds its text to the admin block list. |

The backend runs on port `3000`. The frontend development server runs on port `8080`.

## 📁 Project Structure

```text
.
├── backend/
│   ├── controllers/                 # Login, comments, and moderation logic
│   ├── db/                          # MongoDB connection
│   ├── models/                      # User, comment, and blocked-list models
│   ├── routes/                      # Backend API routes
│   └── server.js                    # Express server
├── frontend/
│   └── src/
│       ├── components/              # Dashboard and interface components
│       ├── contexts/                # Authentication and comment state
│       └── pages/                   # Login, dashboard, comments, and settings
├── Comment Moderation Engine (LSH)/
│   └── src/main/scala/              # Producer, consumer, and LSH processor
└── Comment Moderation Engine (Bloom Filter)/
    └── src/main/scala/              # Producer, consumer, and Bloom processor
```

## ⚙️ Requirements

To run the complete project, you need:

- Node.js and npm
- MongoDB
- Java and sbt
- Apache Kafka
- Apache Spark

The Kafka broker address and the MongoDB database and collection names must match the values used when starting the Spark jobs and backend.

## 🚀 Run the Web Application

### 1. Configure the backend

From the project root, install the backend dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_secret_value
```

The backend uses the MongoDB database `Live_stream_chat`. Make sure the MongoDB connection provides access to it.

Start the backend:

```bash
node backend/server.js
```

### 2. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local address printed by Vite, usually:

```text
http://localhost:8080
```

A user account must already exist in MongoDB to sign in. The repository does not include a user registration or seed script.

## 🌊 Run the Spark Pipelines

Start Kafka and MongoDB before running the Spark jobs. Run each Scala job from its own project folder.

The jobs receive their settings as command-line arguments:

| Job | Arguments |
|---|---|
| `CommentProducer` | JSONL file path, output topic, Kafka address |
| `CommentConsumer` | input topic, output topic, Kafka address, checkpoint path |
| `SimilarityProcessor` | Kafka address, input topic, MongoDB database, checkpoint path, blocked-list collection, comments collection |

For the dashboard to read comments written by Spark, use `test_collection` as the comments collection name. This is the collection configured by the backend's `Comment` model.

The Bloom Filter and LSH pipelines use different processed-comment topics. Keep the producer and consumer topic names consistent when running a pipeline.

> The Scala processors currently contain a MongoDB connection string in the source code. Move it to a secure environment setting before running the processors, and do not commit database credentials to GitHub.

## 🗄️ MongoDB Collections

The backend uses:

- `test_collection` for comments.
- `Blocked_List` for blocked text and moderation source.
- The default Mongoose `users` collection for user accounts.

The Spark processor accepts the comments collection name as an argument. It must match `test_collection` for the backend and dashboard to read the processed comments.

## ⚠️ Current Project Notes

- Kafka, Spark, and MongoDB must be configured separately; the repository does not include a complete deployment setup.
- The frontend and backend use local addresses such as `localhost:3000`.
- The backend login requires an existing MongoDB user account.
- Unblocking and deleting comments in the dashboard currently update frontend state; they are not connected to backend routes.
- The project does not define an automated test suite.

## 📚 What I Learned

This project helped me practice:

- Building a streaming data pipeline with Kafka and Spark.
- Processing text with Scala and Spark Structured Streaming.
- Applying LSH and Bloom Filter techniques to comment moderation.
- Saving and serving data with MongoDB and Express.
- Connecting a React dashboard to a backend API.
