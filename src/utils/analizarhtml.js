import * as cheerio from "cheerio";

export function parseEmailDataTiendaNube(html) {
  const $ = cheerio.load(html);
  const comprador =
    $("h1")
      .text()
      .match(/compra de (.*)/)?.[1]
      ?.trim() || null;
  const getMatch = (regex) => {
    const match = html.match(regex);
    return match ? match[1].trim() : null;
  };

  const numeroOrden = getMatch(/Orden Nro:.*?#(\d+)<\/a>/);
  const email = getMatch(/Email:\s*([^<\n]+)/);
  const nombre = getMatch(/Nombre completo:\s*([^<\n]+)/);
  const dni = getMatch(/DNI:\s*([^<\n]+)/);
  const telefono = getMatch(/Tel[eé]fono:\s*([^<\n]+)/);

  const peso = getMatch(/Peso total de la orden:\s*([^<\n]+)/);
  const medioEnvio = getMatch(/Medio de envio:\s*([^<\n]+)/);
  const direccion = getMatch(/Direcci[oó]n:\s*([^<\n]+)/);
  const numero = getMatch(/N[uú]mero:\s*([^<\n]+)/);
  const localidad = getMatch(/Localidad:\s*([^<\n]+)/) || "";
  const ciudad = getMatch(/Ciudad:\s*([^<\n]+)/);
  const codigoPostal = getMatch(/C[oó]digo Postal:\s*([^<\n]+)/);
  const provincia = getMatch(/Provincia\/Estado:\s*([^<\n]+)/);

  const productos = [];

  $("table tr").each((_, row) => {
    const tds = $(row).find("td");
    if (tds.length === 4) {
      const clonedTd = $(tds[0]).clone();
      clonedTd.find("span").remove();
      productos.push({
        producto: clonedTd.text().replace(/\s+/g, " ").trim(),
        cantidad: $(tds[1]).text().trim(),
        precio: $(tds[2]).text().trim(),
        subtotal: $(tds[3]).text().trim(),
        sku: $(tds[0]).find("span").text().trim(),
      });
    }
  });
  const nuevoArraydeProductos = productos.flatMap(({ cantidad, ...resto }) =>
    Array(parseInt(cantidad)).fill(resto)
  );

  const total = getMatch(/<th[^>]*>Total<\/th>\s*<th[^>]*>(.*?)<\/th>/);
  const metodoPago = getMatch(/M[eé]todo de Pago:\s*([^<\n]+)/);
  const estado = getMatch(
    /<strong[^>]*>Estado de la transacci[oó]n:\s*([^<]+)<\/strong>/
  );

  return {
    comprador,
    numeroOrden,
    contacto: { email, nombre, dni, telefono },
    envio: {
      peso,
      medioEnvio,
      direccion,
      numero,
      localidad,
      ciudad,
      codigoPostal,
      provincia,
    },
    productos: nuevoArraydeProductos,
    total,
    metodoPago,
    estado,
  };
}

export function parseEmailDataTiendaNegocio(emailText) {
  try {

    const texto = emailText;

    const getMatch = (regex) => {
      const m = texto.match(regex);
      return m ? m[1].trim() : "";
    };

    const comprador = getMatch(/Hola\s+([^\n,]+)/);
    const numeroOrden = (() => {
      const m = texto.match(/Nueva venta\s*#(\d+)/i);
      return m ? m[1] : "";
    })();

    const nombreContacto = getMatch(/- Nombre:\s*(.*)/);
    const emailContacto = getMatch(/- Email:\s*(.*)/);
    const dniContacto = getMatch(/- DNI:\s*(.*)/);

    // Sección productos (entre "Productos:" y "Subtotal:")
    const productosSectionMatch = texto.match(
      /Productos:\s*([\s\S]*?)\n\s*Subtotal:/i
    );
    const productosTexto = productosSectionMatch
      ? productosSectionMatch[1].trim()
      : "";

    const productos = [];
    if (productosTexto) {
      const lineas = productosTexto
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      for (const lineaOrig of lineas) {
        const linea = lineaOrig.replace(/^\-\s*/, ""); // quita "- "
        // 1) cantidad: buscar "xN" cercano al final
        const cantidadMatch = linea.match(/x\s*(\d+)(?=(\s*-?\s*\$)|\s*$)/i);
        const cantidad = cantidadMatch ? cantidadMatch[1] : "";

        // 2) precio: buscar el último $... en la línea
        const precioMatch = linea.match(/\$[\d\.,]+(?![\s\S]*\$)/);
        const precioRaw = precioMatch ? precioMatch[0] : "";
        // normalizar precio a string sin signo (como en tu ejemplo anterior mantenemos formato "121549.15")
        const precioNormalized = precioRaw
          ? precioRaw.replace(/\$/g, "").replace(/\./g, "").replace(/,/, ".")
          : "";

       
        const nombre = linea
          .replace(/\s*x\s*\d+\s*-\s*\$[\d\.,]+\s*$/i, "") // quita " x1 - $123"
          .replace(/\s*-\s*\$[\d\.,]+\s*$/i, "") // quita " - $123" si no hay xN
          .trim();

        productos.push({
          producto: nombre || "",
          cantidad: cantidad || "",
          precio: precioRaw ? `$${precioRaw.replace(/\$/g, "").trim()}` : "",
          subtotal: precioRaw ? `$${precioRaw.replace(/\$/g, "").trim()}` : "",
          sku: "",
        });
      }
    }

    // Repetir productos por cantidad (mantengo tu comportamiento anterior)
    const nuevoArraydeProductos = productos.flatMap(
      ({ cantidad, ...resto }) => {
        const qty = parseInt(cantidad) || 0;
        if (qty > 0) return Array(qty).fill(resto);
        // si no hay cantidad válida, devolvemos 1 instancia (para no perder el producto)
        return [resto];
      }
    );

    // Totales y otros
    const total = getMatch(/Total:\s*\$([\d\.,]+)/) || "";
    const metodoPago = (() => {
      const m = texto.match(/Descuento por método de pago\s*\((.*?)\)/i);
      return m ? m[1].trim() : "";
    })();
    const estado = "";

    const envio = {
      peso: "",
      medioEnvio: getMatch(/Costo de envío:\s*(.*)/) || "",
      direccion: "",
      numero: "",
      localidad: "",
      ciudad: "",
      codigoPostal: "",
      provincia: "",
    };

    return {
      comprador,
      numeroOrden,
      contacto: {
        email: emailContacto || "",
        nombre: nombreContacto || "",
        dni: dniContacto || "",
        telefono: "",
      },
      envio,
      productos: nuevoArraydeProductos,
      total,
      metodoPago,
      estado,
    };
  } catch (error) {
    console.error("Error al parsear email:", error);
    return {
      comprador: "",
      numeroOrden: "",
      contacto: { email: "", nombre: "", dni: "", telefono: "" },
      envio: {
        peso: "",
        medioEnvio: "",
        direccion: "",
        numero: "",
        localidad: "",
        ciudad: "",
        codigoPostal: "",
        provincia: "",
      },
      productos: [],
      total: "",
      metodoPago: "",
      estado: "",
    };
  }
}
