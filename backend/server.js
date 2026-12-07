import express from 'express';
import cors from 'cors';import dotenv from 'dotenv';
import {connectDB} from './config/db.js';
import auth from './routes/auth.js';
import records from './routes/records.js';
import admin from './routes/admin.js';
import jobs from './routes/jobs.js';dotenv.config();
import applications from './routes/applications.js';
const app=express();
const allowedOrigins = [
  "http://localhost:5173",
  "https://klanvision-job-portal.vercel.app",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.get('/api/health',(req,res)=>res.json({status:'ok'}));
app.use('/api/auth',auth);
app.use('/api/records',records);
app.use('/api/jobs',jobs);
app.use("/api/admin",admin);
app.use('/api/applications', applications);
const port=process.env.PORT||5000;
connectDB().then(()=>app.listen(port,()=>console.log(`API running on ${port}`))).catch(e=>{console.error(e.message);process.exit(1)});
