import { Router } from "express";
import {
  formaterTiendaNubecontroller,
  formaterTiendaNegociocontroller,
} from "../controllers/formaterController.js";

const formaterRouter = Router();

formaterRouter.post("/formatertiendanube", formaterTiendaNubecontroller);

formaterRouter.post("/formatertiendanegocio", formaterTiendaNegociocontroller);
export default formaterRouter;
