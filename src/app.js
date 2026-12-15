import express from "express";
import connectDB from "./config/database.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { ApolloServer } from "@apollo/server";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { expressMiddleware } from "@as-integrations/express5";
import { socketConnection } from "./utils/socket.js";
import { typeDefs } from "./graphql/typeDefs.js";
import { resolvers } from "./graphql/resolvers/index.js";
import { authenticateUser } from "./graphql/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
const httpServer = createServer(app);
socketConnection(httpServer);

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        "https://devtinder-ixaw94g93-akshay-khatkes-projects.vercel.app",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
      ];
      if (!origin || allowedOrigins.includes(origin) || origin.includes("vercel.app") || origin.includes("localhost")) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));

const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
  plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
});

await apolloServer.start();

app.use(
  "/graphql",
  expressMiddleware(apolloServer, {
    context: async ({ req, res }) => {
      const user = await authenticateUser(req);
      return { req, res, user };
    },
  })
);

connectDB()
  .then(() => {
    console.log("Database connected established");
    const PORT = process.env.PORT || 7777; // Render port देईल, नाहीतर 7777 घेईल
    httpServer.listen(PORT, () => {
      console.log("successfully started server on port " + PORT);
      console.log(`GraphQL endpoint ready at http://localhost:${PORT}/graphql`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
    process.exit(1); // हे ॲप्लिकेशनला एरर सोबत थांबवेल, जेणेकरून Render ला एरर समजेल
  });






// require("./config/database")

// connectDB()

// request handler
//the sequesce of the  route handleres is mattere
// app.use('/',(req,res)=>{
//     res.send("hellow from the server")
// })
// app.use("/test",(req,res)=>{
//     res.send("hellow from the server")
// })

// app.use("/hello",(req,res)=>{
//     res.send("hellow hellow the server")
// })
// app.use("/getData",(req,res)=>{
//     res.send("hellow hellow the server")
// })

// app.get('/user',(res)=>{

// res.send({fn:"akshay",ln:"khatke"})
// })

// app.delete('/user',(res)=>{
    
// res.send("deleted succseffuly")
// })

// app.post('/user',(res)=>{
    
// res.send("post succseffuly")
// })
// app.post('/user',(res)=>{
    
// res.send("patch succseffuly")
// })
// query string params
// app.post('/user?userId=101',(res)=>{
    
// res.send("patch succseffuly")
// })

// dynamic handling

// app.post('/user/:userId/:name/:password',(res)=>{
    
// res.send("patch succseffuly")
// })
// Multiple request hanldres
// app.get('/user',(req,res,next)=>{
    
// console.log("patch succseffuly")

// next()//when we put this taht time only goes to the second funtion else it will check the first oe only
// ,()=>{

// console.log("patch succseffuly")
// res.send("response 2")


// }})
// // scenario 2 
// app.get('/user',(req,res,next)=>{
    
// console.log("patch succseffuly")
// res.send("response 1")
// next()//when we put this taht time only goes to the second funtion else it will check the first oe only
// ,()=>{

// console.log("patch succseffuly")
// res.send("response 2")


// }})

//befiore sceanrio 2

// app.get('/user',(req,res,next)=>{
    
// console.log("patch succseffuly")
// next()//when we put this taht time only goes to the second funtion else it will check the first oe only

// res.send("response 1")
// ,()=>{

// console.log("patch succseffuly 2")
// res.send("response 2")


// }})

// output 
// patch succseffuly consoles
// patch succseffuly 2 consoles
// response 2

// error for res.send("response 1")




// ----

// we want next always to go in next request hanldres



// app.get('/user',(req,res,next)=>{
    
// console.log("patch succseffuly")
// next()//when we put this taht time only goes to the second funtion else it will check the first oe only

// res.send("response 1")
// ,()=>{

// console.log("patch succseffuly 2")
// res.send("response 2")


// }})

// app.get('/user',(req,res,next)=>{
    
// console.log("patch succseffuly")
// next()//when we put this taht time only goes to the second funtion else it will check the first oe only

// res.send("response 2")
// ,()=>{

// console.log("patch succseffuly 3")
// res.send("response 2")


// }},
// ()=>{

// })
// the inner function called midlewwares



// for middleware
// we use the app.use
// app.use("/admin",(req,res,next)=>{
//     if(!auth){
//  res.status(401).send("authentication error")
//     }else{
//         next()
//     }

// })
// app.use("/admin/getAlluser",(req,res,next)=>{
  
//    res.send("Resp send successfully")
   

// })


// app.use("/admin",adminAuth)
// app.use("/user",userAuth)
// app.get("/user/login",(req,res)=>{
//     res.send("login succsful")
// })
