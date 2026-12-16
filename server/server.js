// server/server.js
// const express = require('express');
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectPgSimple from "connect-pg-simple";
import quiz from "./routes/quiz.js";
import register from "./routes/register.js";
import commonsense from "./routes/commonsense.js";
import horror from "./routes/horror.js";
import community from "./routes/community.js";
import login from "./routes/Login.js";
import email from "./routes/email.js";
import comment from "./routes/comment.js";
import check from "./routes/authRoutes.js";
import support from "./routes/support.js";
import quizRequests from "./routes/quizRequests.js";
import oauth from "./routes/oauth.js";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import swaggerUi from 'swagger-ui-express';
import pool from "./config/database.js";
import { getAllowedOrigins } from "./config/appUrl.js";


//세션
import session from "express-session";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const swaggerDocument = parseYaml(
  readFileSync(join(__dirname, "swagger/swagger_final.yaml"), "utf8")
);



const app = express();
const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
const PostgresSessionStore = connectPgSimple(session);

if (isProduction) {
  app.set("trust proxy", 1);
}

app.use(express.json());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || getAllowedOrigins().has(origin)) return callback(null, true);
      return callback(new Error("허용되지 않은 출처입니다."));
    },
    credentials: true, // 세션 쿠키 허용할 경우 꼭 필요
  })
);

//세션 미들웨어
app.use(
  session({
    name: "pooptime.sid",
    store: new PostgresSessionStore({
      pool,
      tableName: "user_sessions",
      createTableIfMissing: true,
    }),
    secret: process.env.SECRETKEY,
    resave: false,
    saveUninitialized: false,
    proxy: isProduction,
    cookie: {
      maxAge: 1000 * 60 * 60,
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
    },
  })
);

app.get("/", (req, res) => {
  res.send("Hello World");
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/auth", check);
app.use("/quiz", quiz);
app.use("/register", register);
app.use("/knowledge", commonsense);
app.use("/horror", horror);
app.use("/community", community);
app.use("/login", login);
app.use("/comment", comment);
app.use("/email", email);
app.use("/support", support);
app.use("/quiz-requests", quizRequests);
app.use("/oauth", oauth);

const PORT = process.env.PORT || process.env.SERVERPORT || 8080;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
