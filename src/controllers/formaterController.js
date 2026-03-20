import {
  parseEmailDataTiendaNube,
  parseEmailDataTiendaNegocio,
} from "../utils/analizarhtml.js";

export function formaterTiendaNubecontroller(req, res) {
  try {
    const html = req.body.Users;
    const response = parseEmailDataTiendaNube(html);
    return res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export function formaterTiendaNegociocontroller(req, res) {
  try {
    const html = req.body.Users;
    const response = parseEmailDataTiendaNegocio(html);
    return res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
