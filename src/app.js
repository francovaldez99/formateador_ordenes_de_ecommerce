import express from "express";
import morgan from "morgan";
import cors from "cors";
import formaterRouter from "./routes/formater.router.js";
import helmet from "helmet";
import { CORS_ORIGIN } from "./utils/env.js";

const app = express();
let corsconfig = {
  origin: CORS_ORIGIN,
};
app.use(express.json());
// app.use(function (req, res, next) {
//     console.log(req.body);

//   next();
// });
app.use(helmet());
app.use(cors(corsconfig));

app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).send("Something broke!");
});
// console.log(parseEmailDataTiendaNegocio(example1))
app.use(formaterRouter);

export default app;
