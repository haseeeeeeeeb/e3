import http from "http";
import { Server } from "socket.io";
import { app } from "./app";
import { MongoClient, ObjectId } from './lib/mongolocal';

const PORT = 3001;
const CLIENT_ORIGIN = 'http://localhost:5173';

const client = new MongoClient('local://myapp', "C:/Users/26100170/Desktop/exam3/exam3-release/release/backend/data");
async function connectDB(): Promise<void> {
  await client.connect();
  console.log("MongoDB connected. Data stored at ./data");
}
connectDB();
const db = client.db('myapp');

/////////////////////////////////////////////////////
export interface IUser{
  username: string;
  password: string;
  displayName: string;
  coins: number;
  total_played: number;
}
const User = db.collection<IUser>('users');

export default User;




////////////////////////////////////////////////////
async function main(): Promise<void> {

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: CLIENT_ORIGIN,
      methods: ["GET", "POST"],
      credentials: false,
    },
  });

  // registerSocketHandlers(io);

  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

main().catch((err: unknown) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});