import mongoose from "mongoose";

const CONNECTION_TIMEOUT_MS = 15000;

function getMongoUri() {
  if (!process.env.MONGO_URI?.trim()) {
    throw new Error("MONGO_URI is not configured");
  }

  let mongoUri = process.env.MONGO_URI.trim();

  if (
    (mongoUri.startsWith('"') && mongoUri.endsWith('"')) ||
    (mongoUri.startsWith("'") && mongoUri.endsWith("'"))
  ) {
    mongoUri = mongoUri.slice(1, -1).trim();
  }

  if (!/^mongodb(\+srv)?:\/\//i.test(mongoUri)) {
    throw new Error("MONGO_URI must start with mongodb:// or mongodb+srv://");
  }

  return mongoUri;
}

const connectDB = async () => {
  const mongoUri = getMongoUri();

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: CONNECTION_TIMEOUT_MS,
    connectTimeoutMS: CONNECTION_TIMEOUT_MS,
  });
  console.log(`MongoDB Connected: ${connection.connection.host}`);
  return connection;
};

export const getSafeMongoConnectionError = (error) => {
  if (error.message === "MONGO_URI is not configured") {
    return "MONGO_URI is missing in the server environment.";
  }

  if (error.message?.startsWith("MONGO_URI must start")) {
    return "MONGO_URI is invalid; it must start with mongodb:// or mongodb+srv://.";
  }

  if (
    error.name === "MongooseServerSelectionError" ||
    error.name === "MongoNetworkError"
  ) {
    return `MongoDB server selection failed within ${CONNECTION_TIMEOUT_MS / 1000}s. Verify the Atlas cluster is running, its network access allows this host, and MONGO_URI uses the correct cluster host and database.`;
  }

  if (error.name === "MongoParseError") {
    return "MongoDB rejected MONGO_URI as malformed. Verify the Atlas connection string format and URL-encode special characters in credentials.";
  }

  if (error.name === "MongoServerError") {
    return "MongoDB rejected the connection. Verify the Atlas database user and credentials.";
  }

  return `MongoDB connection failed (${error.name || "unknown error"}). Verify MONGO_URI and Atlas access settings.`;
};

export default connectDB;
