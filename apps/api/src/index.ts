import express from "express";

const app = express();
const port = process.env.PORT ?? 3000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "saybrave-api" });
});

app.listen(port, () => {
  console.log(`SayBrave API listening on port ${port}`);
});

export default app;
